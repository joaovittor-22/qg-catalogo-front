import { describe, expect, it } from 'vitest'
import { formatCep, parseMoneyInput } from '../../app/utils/masks'
import { formatPhone } from '../../app/utils/phone'

describe('máscaras brasileiras', () => {
  it('formata CEP e limita a oito dígitos', () => expect(formatCep('123456789')).toBe('12345-678'))
  it('formata telefone celular', () =>
    expect(formatPhone('11987654321')).toBe('+55 (11) 98765-4321'))
  it('converte entrada monetária em número', () =>
    expect(parseMoneyInput('R$ 1.234,56')).toBe(1234.56))
})
