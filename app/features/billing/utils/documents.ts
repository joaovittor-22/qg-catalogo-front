import { onlyDigits } from '~/utils/phone'

/** CPF (11 dígitos) ou CNPJ (14), com a máscara que o usuário espera ver. */
export function formatDocument(value: string): string {
  const d = onlyDigits(value).slice(0, 14)
  if (d.length <= 11) {
    return d
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4')
  }
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5')
}

/** Só CPF: 000.000.000-00. */
export function formatCpf(value: string): string {
  return formatDocument(onlyDigits(value).slice(0, 11))
}

/** Só CNPJ: 00.000.000/0000-00. Com poucos dígitos, formatDocument leria como CPF. */
export function formatCnpj(value: string): string {
  return onlyDigits(value)
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5')
}

const allEqual = (d: string) => new Set(d).size === 1

function cpfDigit(d: string, length: number): number {
  let sum = 0
  for (let i = 0; i < length; i++) sum += Number(d[i]) * (length + 1 - i)
  const rest = (sum * 10) % 11
  return rest === 10 ? 0 : rest
}

function cnpjDigit(d: string, weights: number[]): number {
  const sum = weights.reduce((acc, weight, i) => acc + Number(d[i]) * weight, 0)
  const rest = sum % 11
  return rest < 2 ? 0 : 11 - rest
}

export function isValidCpf(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length !== 11 || allEqual(d)) return false
  return cpfDigit(d, 9) === Number(d[9]) && cpfDigit(d, 10) === Number(d[10])
}

export function isValidCnpj(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length !== 14 || allEqual(d)) return false
  return (
    cnpjDigit(d, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(d[12]) &&
    cnpjDigit(d, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(d[13])
  )
}

export function isValidDocument(value: string): boolean {
  const d = onlyDigits(value)
  return d.length === 11 ? isValidCpf(d) : d.length === 14 && isValidCnpj(d)
}
