import { onlyDigits } from './phone'

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = onlyDigits(phone)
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
