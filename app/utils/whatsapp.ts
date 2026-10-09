import { phoneToE164Digits } from './phone'

export function buildWhatsAppUrl(phone: string, message: string): string {
  // O wa.me exige o DDI; um numero salvo sem ele geraria link invalido.
  const digits = phoneToE164Digits(phone)
  if (!digits) throw new Error('Número do WhatsApp inválido.')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function isSafeWhatsAppUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com'].includes(url.hostname)
  } catch {
    return false
  }
}
