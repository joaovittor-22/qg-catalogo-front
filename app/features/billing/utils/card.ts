import { onlyDigits } from '~/utils/phone'

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'elo' | 'hipercard' | 'diners' | 'unknown'

export const brandLabel: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  elo: 'Elo',
  hipercard: 'Hipercard',
  diners: 'Diners Club',
  unknown: 'Cartão',
}

const startsWith = (digits: string, prefixes: string[]) =>
  prefixes.some((p) => digits.startsWith(p))

/**
 * Faixas do Elo que ficam dentro do Visa (4xxxxx): só valem com o prefixo
 * completo de 6 dígitos. Antes disso o cartão aparece como Visa e vira Elo no
 * sexto dígito — melhor do que chamar de Elo um Visa comum.
 */
const ELO_DENTRO_DO_VISA = [
  '401178',
  '401179',
  '431274',
  '438935',
  '451416',
  '457393',
  '457631',
  '457632',
]
/** Faixas do Elo sem conflito com Visa ou Mastercard: bastam poucos dígitos. */
const ELO_CURTAS = ['5041', '5066', '5067', '509', '627780', '6362', '6363', '650', '6516', '6550']
const HIPERCARD = ['606282', '6062', '3841']

/**
 * Bandeira pelos primeiros dígitos (BIN), já a partir do primeiro: 4 é Visa,
 * 5 e 2 são Mastercard, e nos dígitos seguintes a bandeira se refina. Elo e
 * Hipercard vêm antes de Visa e Mastercard porque usam faixas dentro delas.
 * Com 3 ou 6 no início ainda não dá para saber: espera o segundo dígito.
 */
export function detectBrand(value: string): CardBrand {
  const d = onlyDigits(value)
  if (d.length === 0) return 'unknown'
  if (d.length === 1) return d === '4' ? 'visa' : d === '5' || d === '2' ? 'mastercard' : 'unknown'
  if (startsWith(d, HIPERCARD)) return 'hipercard'
  if (startsWith(d, ELO_DENTRO_DO_VISA) || startsWith(d, ELO_CURTAS)) return 'elo'
  if (startsWith(d, ['34', '37'])) return 'amex'
  if (startsWith(d, ['36', '38', '300', '301', '302', '303', '304', '305'])) return 'diners'
  if (d.startsWith('4')) return 'visa'
  const two = Number(d.slice(0, 2))
  const four = d.length >= 4 ? Number(d.slice(0, 4)) : 0
  if ((two >= 51 && two <= 55) || (four >= 2221 && four <= 2720)) return 'mastercard'
  return 'unknown'
}

/** 0000 0000 0000 0000; a Amex agrupa em 4-6-5. */
export function formatCardNumber(value: string): string {
  const d = onlyDigits(value).slice(0, 19)
  const groups = detectBrand(d) === 'amex' ? [4, 6, 5] : [4, 4, 4, 4, 3]
  const parts: string[] = []
  let start = 0
  for (const size of groups) {
    if (start >= d.length) break
    parts.push(d.slice(start, start + size))
    start += size
  }
  return parts.join(' ')
}

/** Algoritmo de Luhn. */
export function isValidLuhn(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length < 13 || d.length > 19) return false
  let sum = 0
  let double = false
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i])
    if (double) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    double = !double
  }
  return sum % 10 === 0
}

/** A Amex tem CVV de 4 dígitos; as demais, 3. */
export function cvvLength(brand: CardBrand): number {
  return brand === 'amex' ? 4 : 3
}

/** MM/AA enquanto digita: "1" fica "1", "2" vira "02/", "1230" vira "12/30". */
export function formatExpiry(value: string): string {
  let d = onlyDigits(value).slice(0, 4)
  if (d.length === 1 && Number(d) > 1) d = `0${d}`
  return d.length > 2
    ? `${d.slice(0, 2)}/${d.slice(2)}`
    : d.length === 2 && value.includes('/')
      ? `${d}/`
      : d
}

export function parseExpiry(value: string): { month: number; year: number } | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)
  if (!match) return null
  const month = Number(match[1])
  if (month < 1 || month > 12) return null
  return { month, year: 2000 + Number(match[2]) }
}

/** O cartão vale até o último dia do mês impresso nele. */
export function isExpiryValid(value: string, now: Date = new Date()): boolean {
  const parsed = parseExpiry(value)
  if (!parsed) return false
  const currentMonth = now.getFullYear() * 12 + now.getMonth() + 1
  return parsed.year * 12 + parsed.month >= currentMonth
}
