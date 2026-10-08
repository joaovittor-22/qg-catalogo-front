import { onlyDigits } from './phone'

export function formatCep(value: string): string {
  const digits = onlyDigits(value).slice(0, 8)
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits
}

export function parseMoneyInput(value: string): number {
  return Number(onlyDigits(value)) / 100
}
