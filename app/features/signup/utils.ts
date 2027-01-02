import { onlyDigits, phoneToE164Digits } from '~/utils/phone'

/** Endereço do cardápio a partir do nome da loja: "Padaria São João" vira "padaria-sao-joao". */
export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63)
    .replace(/-+$/g, '')
}

export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/

/** Endereços que o site usa para as próprias páginas (a API recusa os mesmos). */
export const RESERVED_SLUGS = [
  'admin',
  'api',
  'app',
  'assets',
  'cadastro',
  'esqueci-senha',
  'favoritas',
  'login',
  'logout',
  'lojas',
  'para',
  'plataforma',
  'privacidade',
  'privacidade-clientes',
  'public',
  'redefinir-senha',
  'static',
  'termos',
  'www',
]

/** Telefone brasileiro: DDD de 2 dígitos e fixo (8) ou celular (9, começando em 9). */
export function isValidBrPhone(value: string): boolean {
  const national = phoneToE164Digits(value).slice(2)
  if (national.length < 10 || national.length > 11) return false
  if (national[0] === '0' || national[1] === '0') return false
  return national.length === 10 || national[2] === '9'
}

/** Só DDD + número, como a API espera (sem +55). */
export function nationalPhone(value: string): string {
  return phoneToE164Digits(value).slice(2)
}

export function isValidCep(value: string): boolean {
  return onlyDigits(value).length === 8
}

export const UFS = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
] as const
