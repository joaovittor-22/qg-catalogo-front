import { describe, expect, it } from 'vitest'
import { formatPhone, onlyDigits } from '../../app/utils/phone'
import { buildWhatsAppUrl, isSafeWhatsAppUrl } from '../../app/utils/whatsapp'

describe('phone and WhatsApp utils', () => {
  it('normaliza e formata telefones brasileiros', () => {
    expect(onlyDigits('+55 (11) 99999-8888')).toBe('5511999998888')
    expect(formatPhone('11999998888')).toBe('+55 (11) 99999-8888')
  })

  it('codifica mensagens e aceita somente hosts oficiais', () => {
    expect(buildWhatsAppUrl('5511999998888', 'Olá & obrigado')).toBe(
      'https://wa.me/5511999998888?text=Ol%C3%A1%20%26%20obrigado',
    )
    expect(isSafeWhatsAppUrl('https://wa.me/5511999998888')).toBe(true)
    expect(isSafeWhatsAppUrl('https://wa.me.evil.example/roubo')).toBe(false)
    expect(isSafeWhatsAppUrl('javascript:alert(1)')).toBe(false)
  })

  it('mostra o DDI mesmo quando quem digita nao informa', () => {
    expect(formatPhone('62988887777')).toBe('+55 (62) 98888-7777')
    expect(formatPhone('5562988887777')).toBe('+55 (62) 98888-7777')
    expect(formatPhone('+55 (62) 98888-7777')).toBe('+55 (62) 98888-7777')
  })

  it('distingue celular de fixo pelo tamanho', () => {
    expect(formatPhone('6233334444')).toBe('+55 (62) 3333-4444')
    expect(formatPhone('62988887777')).toBe('+55 (62) 98888-7777')
  })

  it('formata enquanto o usuario digita', () => {
    expect(formatPhone('')).toBe('')
    expect(formatPhone('62')).toBe('+55 (62')
    expect(formatPhone('629')).toBe('+55 (62) 9')
  })

  it('o link do WhatsApp sai com o DDI, mesmo sem ele no cadastro', () => {
    expect(buildWhatsAppUrl('62988887777', 'oi')).toContain('wa.me/5562988887777')
    expect(buildWhatsAppUrl('5562988887777', 'oi')).toContain('wa.me/5562988887777')
    expect(buildWhatsAppUrl('+55 (62) 98888-7777', 'oi')).toContain('wa.me/5562988887777')
  })
})
