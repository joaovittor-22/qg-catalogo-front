/** Fuso do horário de funcionamento, se a loja não escolher. */
export const DEFAULT_TIMEZONE = 'America/Sao_Paulo'

/**
 * Os fusos do Brasil (sem horário de verão desde 2019). O horário de funcionamento da loja é a
 * hora local dela: em Manaus, "abre às 08:00" é 08:00 de Manaus.
 */
export const BRAZIL_TIMEZONES = [
  { value: 'America/Sao_Paulo', label: 'Horário de Brasília (UTC−3)' },
  {
    value: 'America/Manaus',
    label: 'Amazonas, Mato Grosso, Mato Grosso do Sul, Rondônia e Roraima (UTC−4)',
  },
  { value: 'America/Rio_Branco', label: 'Acre e sudoeste do Amazonas (UTC−5)' },
  { value: 'America/Noronha', label: 'Fernando de Noronha (UTC−2)' },
] as const

/** As opções do seletor, incluindo um fuso salvo que não está na lista (ex.: America/Cuiaba). */
export function timezoneOptions(current?: string): { value: string; label: string }[] {
  const options: { value: string; label: string }[] = [...BRAZIL_TIMEZONES]
  if (current && !options.some((option) => option.value === current)) {
    options.push({ value: current, label: current })
  }
  return options
}

/** Estados fora do horário de Brasília: o cadastro sugere o fuso pela UF do endereço. */
const TIMEZONE_BY_UF: Record<string, string> = {
  AM: 'America/Manaus',
  MT: 'America/Manaus',
  MS: 'America/Manaus',
  RO: 'America/Manaus',
  RR: 'America/Manaus',
  AC: 'America/Rio_Branco',
}

export function timezoneForUf(uf: string): string {
  return TIMEZONE_BY_UF[uf.trim().toUpperCase()] ?? DEFAULT_TIMEZONE
}
