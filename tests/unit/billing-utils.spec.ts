import { describe, expect, it } from 'vitest'
import {
  detectBrand,
  formatCardNumber,
  formatExpiry,
  isExpiryValid,
  isValidLuhn,
  cvvLength,
  parseExpiry,
} from '../../app/features/billing/utils/card'
import {
  formatDocument,
  isValidCnpj,
  isValidCpf,
  isValidDocument,
} from '../../app/features/billing/utils/documents'

describe('CPF e CNPJ', () => {
  it('aplica a máscara enquanto digita, trocando de CPF para CNPJ no 12º dígito', () => {
    expect(formatDocument('5')).toBe('5')
    expect(formatDocument('52998')).toBe('529.98')
    expect(formatDocument('52998224725')).toBe('529.982.247-25')
    expect(formatDocument('529982247251')).toBe('52.998.224/7251')
    expect(formatDocument('11222333000181')).toBe('11.222.333/0001-81')
    expect(formatDocument('112223330001819999')).toBe('11.222.333/0001-81')
  })

  it('confere os dígitos verificadores', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true)
    expect(isValidCpf('529.982.247-24')).toBe(false)
    expect(isValidCpf('111.111.111-11')).toBe(false)
    expect(isValidCnpj('11.222.333/0001-81')).toBe(true)
    expect(isValidCnpj('11.222.333/0001-80')).toBe(false)
    expect(isValidDocument('52998224725')).toBe(true)
    expect(isValidDocument('11222333000181')).toBe(true)
    expect(isValidDocument('123')).toBe(false)
  })
})

describe('cartão de crédito', () => {
  it('detecta as bandeiras do Brasil, com Elo e Hipercard antes de Visa e Mastercard', () => {
    expect(detectBrand('4111 1111')).toBe('visa')
    expect(detectBrand('5555 5555')).toBe('mastercard')
    expect(detectBrand('2223 0000')).toBe('mastercard')
    expect(detectBrand('3782 8224')).toBe('amex')
    expect(detectBrand('3056 9309')).toBe('diners')
    expect(detectBrand('6362 9700')).toBe('elo')
    expect(detectBrand('5067 0000')).toBe('elo')
    expect(detectBrand('4011 7800')).toBe('elo')
    expect(detectBrand('6062 8256')).toBe('hipercard')
    expect(detectBrand('9')).toBe('unknown')
  })

  it('identifica já no primeiro dígito e refina nos seguintes', () => {
    expect(detectBrand('')).toBe('unknown')
    expect(detectBrand('4')).toBe('visa')
    expect(detectBrand('5')).toBe('mastercard')
    expect(detectBrand('2')).toBe('mastercard')
    expect(detectBrand('3')).toBe('unknown') // Amex, Diners ou outra: depende do 2º dígito
    expect(detectBrand('6')).toBe('unknown') // Elo, Hipercard ou outra
    expect(detectBrand('37')).toBe('amex')
    expect(detectBrand('401')).toBe('visa')
    expect(detectBrand('4011')).toBe('visa') // Visa comum: ainda não é a faixa do Elo
    expect(detectBrand('401178')).toBe('elo') // sexto dígito: virou Elo
    expect(detectBrand('401180')).toBe('visa')
    expect(detectBrand('6362')).toBe('elo')
    expect(detectBrand('6363')).toBe('elo')
    expect(detectBrand('6062')).toBe('hipercard')
    expect(detectBrand('636')).toBe('unknown') // ainda não dá para saber
    expect(detectBrand('50')).toBe('unknown') // 50 não é Mastercard (51 a 55); pode virar Elo (5067)
    expect(detectBrand('5067')).toBe('elo')
  })

  it('agrupa o número: 4-4-4-4, e 4-6-5 na Amex', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('41111')).toBe('4111 1')
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005')
    expect(formatCardNumber('4111-1111-1111-1111-9999999')).toBe('4111 1111 1111 1111 999')
  })

  it('valida o número pelo algoritmo de Luhn', () => {
    expect(isValidLuhn('4111 1111 1111 1111')).toBe(true)
    expect(isValidLuhn('3782 822463 10005')).toBe(true)
    expect(isValidLuhn('4111 1111 1111 1112')).toBe(false)
    expect(isValidLuhn('4111')).toBe(false)
  })

  it('CVV: 4 dígitos na Amex e 3 nas outras', () => {
    expect(cvvLength('amex')).toBe(4)
    expect(cvvLength('visa')).toBe(3)
    expect(cvvLength('unknown')).toBe(3)
  })

  it('validade MM/AA: máscara ao digitar e vale até o fim do mês', () => {
    expect(formatExpiry('1')).toBe('1')
    expect(formatExpiry('2')).toBe('02')
    expect(formatExpiry('12')).toBe('12')
    expect(formatExpiry('123')).toBe('12/3')
    expect(formatExpiry('1230')).toBe('12/30')
    expect(formatExpiry('12/3099')).toBe('12/30')
    expect(parseExpiry('12/30')).toEqual({ month: 12, year: 2030 })
    expect(parseExpiry('13/30')).toBeNull()
    expect(parseExpiry('1230')).toBeNull()

    const hoje = new Date(2026, 9, 17) // outubro de 2026
    expect(isExpiryValid('10/26', hoje)).toBe(true)
    expect(isExpiryValid('09/26', hoje)).toBe(false)
    expect(isExpiryValid('01/27', hoje)).toBe(true)
    expect(isExpiryValid('00/27', hoje)).toBe(false)
  })
})
