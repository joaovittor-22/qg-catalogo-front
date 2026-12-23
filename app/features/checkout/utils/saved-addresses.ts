import type { CheckoutValues } from '../schemas/checkout'
import { onlyDigits } from '~/utils/phone'

/**
 * Endereços já usados neste aparelho, por loja. Ficam só no navegador: buscar no servidor pelo
 * telefone mostraria o endereço de qualquer pessoa a quem soubesse o número dela.
 */
const ADDRESS_FIELDS = [
  'cep',
  'street',
  'number',
  'complement',
  'district',
  'city',
  'state',
  'reference',
] as const
const MAX_ADDRESSES = 3

export type SavedAddress = { phone: string } & Partial<
  Record<(typeof ADDRESS_FIELDS)[number], string>
>

const storageKey = (slug: string) => `enderecos:${slug.trim().toLowerCase()}`

function isSavedAddress(value: unknown): value is SavedAddress {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.phone === 'string' &&
    typeof candidate.street === 'string' &&
    ADDRESS_FIELDS.every((field) => ['string', 'undefined'].includes(typeof candidate[field]))
  )
}

function readAll(slug: string): SavedAddress[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(slug)) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isSavedAddress) : []
  } catch {
    return []
  }
}

/** Os endereços deste aparelho usados com este telefone, do mais recente ao mais antigo. */
export function readSavedAddresses(slug: string, phone: string): SavedAddress[] {
  const digits = onlyDigits(phone)
  return digits.length < 10 ? [] : readAll(slug).filter((address) => address.phone === digits)
}

export function saveAddress(slug: string, values: CheckoutValues): void {
  if (values.type !== 'entrega' || !values.street) return
  const address: SavedAddress = { phone: onlyDigits(values.phone) }
  for (const field of ADDRESS_FIELDS) address[field] = values[field] || undefined
  const sameAs = (other: SavedAddress) =>
    other.phone === address.phone &&
    other.cep === address.cep &&
    other.street === address.street &&
    other.number === address.number &&
    other.complement === address.complement
  try {
    const others = readAll(slug).filter((other) => !sameAs(other))
    localStorage.setItem(
      storageKey(slug),
      JSON.stringify([address, ...others].slice(0, MAX_ADDRESSES)),
    )
  } catch {
    // armazenamento cheio ou bloqueado: guardar o endereço é só uma conveniência
  }
}

export function forgetAddresses(slug: string): void {
  try {
    localStorage.removeItem(storageKey(slug))
  } catch {
    // armazenamento bloqueado: não havia nada guardado
  }
}
