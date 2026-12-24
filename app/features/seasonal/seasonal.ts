import type { components } from '../../../shared/api/generated/schema'

export type SeasonPeriod = components['schemas']['PeriodoResponse']
export type Season = NonNullable<SeasonPeriod['tipo']>

/** O período como a tela edita; as datas são "MM-dd" e valem todo ano. */
export interface EditablePeriod {
  tipo: Season
  inicio: string
  fim: string
}

export const SEASON_OPTIONS: Array<{ label: string; value: Season }> = [
  { label: 'O ano todo', value: 'ANO_TODO' },
  { label: 'Época de panetone', value: 'PANETONE' },
  { label: 'Época de chester inteiro', value: 'CHESTER' },
  { label: 'Época de ovo de Páscoa', value: 'OVO_DE_PASCOA' },
]

export const SEASON_TITLES: Record<Season, string> = {
  ANO_TODO: 'O ano todo',
  PANETONE: 'Panetones e chocotones',
  CHESTER: 'Chester inteiro',
  OVO_DE_PASCOA: 'Ovos de Páscoa',
}

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]
export const MONTH_OPTIONS = MONTHS.map((label, index) => ({ label, value: index + 1 }))

export function splitDate(value: string): { month: number; day: number } {
  const [month, day] = value.split('-').map(Number)
  return { month: month || 1, day: day || 1 }
}

/** 29 de fevereiro existe em ano bissexto, e a API aceita. */
export const daysIn = (month: number) => new Date(Date.UTC(2028, month, 0)).getUTCDate()

/** Ao trocar o mês, 31 vira o último dia dele. */
export function joinDate(month: number, day: number): string {
  const two = (value: number) => String(value).padStart(2, '0')
  return `${two(month)}-${two(Math.min(day, daysIn(month)))}`
}

export function toEditable(periods: SeasonPeriod[]): EditablePeriod[] {
  return periods.map(({ tipo, inicio, fim }) => ({
    tipo: tipo ?? 'ANO_TODO',
    inicio: inicio ?? '01-01',
    fim: fim ?? '12-31',
  }))
}

export function describeSeason({ inicio, fim }: Pick<EditablePeriod, 'inicio' | 'fim'>): string {
  if (inicio === '01-01' && fim === '12-31') return 'Aparece o ano todo.'
  const text = (value: string) => {
    const { month, day } = splitDate(value)
    return `${day === 1 ? '1º' : day} de ${MONTHS[month - 1]}`
  }
  if (inicio === fim) return `Aparece só em ${text(inicio)}.`
  const next = fim < inicio ? ' do ano seguinte' : ''
  return `Aparece de ${text(inicio)} a ${text(fim)}${next}, todo ano.`
}
