const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
})

export function formatDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateTimeFormatter.format(date)
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })

export function formatDate(value: string | Date): string {
  // Data sem hora ("2026-11-18"): o Date leria como meia-noite UTC, que no Brasil ainda é o dia
  // anterior. Formata direto.
  const onlyDate = typeof value === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null
  if (onlyDate) return `${onlyDate[3]}/${onlyDate[2]}/${onlyDate[1]}`
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/**
 * Quando a loja abre de novo, no relógio da loja: "hoje às 18:00", "amanhã às 08:00",
 * "quarta às 08:00". A API manda a data com o deslocamento do fuso da loja
 * ("2026-10-19T18:00:00-03:00"), e é ele que decide o que é "hoje", não o fuso de quem olha.
 */
export function formatNextOpening(iso: string, now: Date = new Date()): string {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.exec(iso)
  if (!match) return ''
  const [, year, month, day, hour, minute, offset] = match
  const offsetMinutes =
    offset === 'Z'
      ? 0
      : (offset!.startsWith('-') ? -1 : 1) *
        (Number(offset!.slice(1, 3)) * 60 + Number(offset!.slice(4, 6)))
  // Os campos UTC deste Date são a hora local da loja agora.
  const storeNow = new Date(now.getTime() + offsetMinutes * 60_000)
  const today = Date.UTC(storeNow.getUTCFullYear(), storeNow.getUTCMonth(), storeNow.getUTCDate())
  const target = Date.UTC(Number(year), Number(month) - 1, Number(day))
  const days = Math.round((target - today) / 86_400_000)
  const time = `${hour}:${minute}`
  if (days <= 0) return `hoje às ${time}`
  if (days === 1) return `amanhã às ${time}`
  if (days < 7) return `${WEEKDAYS[new Date(target).getUTCDay()]} às ${time}`
  return `${day}/${month} às ${time}`
}

const timeFormatter = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' })

/** Só a hora ("14:05"), no fuso de quem olha. */
export function formatTime(value: string | Date | number): string {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? '' : timeFormatter.format(date)
}

/** Período de um banner ou cupom, com os dois dias incluídos; sem datas, vale sempre. */
export function describePeriod(start?: string, end?: string): string {
  if (start && end) return `De ${formatDate(start)} a ${formatDate(end)}`
  if (start) return `A partir de ${formatDate(start)}`
  if (end) return `Até ${formatDate(end)}`
  return 'Sem prazo'
}
