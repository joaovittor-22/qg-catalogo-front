/** Regra da senha nova, a mesma da API (SenhaForte.java). Não vale para entrar. */
export const PASSWORD_RULES = [
  { label: '8 caracteres ou mais', ok: (pw: string) => [...pw].length >= 8 },
  { label: 'Uma letra maiúscula', ok: (pw: string) => /\p{Lu}/u.test(pw) },
  { label: 'Uma letra minúscula', ok: (pw: string) => /\p{Ll}/u.test(pw) },
  { label: 'Um número', ok: (pw: string) => /\p{Nd}/u.test(pw) },
  { label: 'Um símbolo (como ! @ # -)', ok: (pw: string) => /[^\p{L}\p{N}\s]/u.test(pw) },
] as const

export const PASSWORD_MESSAGE =
  'Use 8 caracteres ou mais, com letra maiúscula, minúscula, número e símbolo.'

/** A API guarda até 72 bytes (limite do bcrypt); letra acentuada ocupa dois. */
export function isStrongPassword(pw: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.ok(pw)) && new TextEncoder().encode(pw).length <= 72
}
