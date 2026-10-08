import { describe, expect, it } from 'vitest'
import { formatPhone, onlyDigits } from '../../app/utils/phone'
import { buildWhatsAppUrl, isSafeWhatsAppUrl } from '../../app/utils/whatsapp'

describe('phone and WhatsApp utils', () => {
  it('normaliza e formata telefones brasileiros', () => {
    expect(onlyDigits('+55 (11) 99999-8888')).toBe('5511999998888')
    expect(formatPhone('11999998888')).toBe('(11) 99999-8888')
  })

  it('codifica mensagens e aceita somente hosts oficiais', () => {
    expect(buildWhatsAppUrl('5511999998888', 'Olá & obrigado')).toBe(
      'https://wa.me/5511999998888?text=Ol%C3%A1%20%26%20obrigado',
    )
    expect(isSafeWhatsAppUrl('https://wa.me/5511999998888')).toBe(true)
    expect(isSafeWhatsAppUrl('https://wa.me.evil.example/roubo')).toBe(false)
    expect(isSafeWhatsAppUrl('javascript:alert(1)')).toBe(false)
  })
})
