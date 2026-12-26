export interface Bar {
  label: string
  value: number
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** Um traço por dia até uns três meses; daí em diante, um por mês. */
export function dailyBars(days: Array<{ dia?: string; value: number }>): Bar[] {
  const bars = new Map<string, Bar>()
  const monthly = days.length > 92
  for (const { dia, value } of days) {
    const [year, month, day] = (dia ?? '').split('-')
    if (!year || !month || !day) continue
    const label = monthly ? `${MONTHS[Number(month) - 1]}/${year.slice(2)}` : `${day}/${month}`
    const key = monthly ? `${year}-${month}` : dia!
    const bar = bars.get(key)
    if (bar) bar.value += value
    else bars.set(key, { label, value })
  }
  return [...bars.values()]
}

/** O pico de cada meia hora: a média esconderia justamente o que interessa. */
export function halfHourPeaks(
  points: Array<{ em?: string; value?: number }>,
  formatTime: (date: Date) => string,
): Bar[] {
  const slot = 30 * 60_000
  const peaks = new Map<number, number>()
  for (const { em, value } of points) {
    const time = Date.parse(em ?? '')
    if (Number.isNaN(time) || value === undefined) continue
    const start = Math.floor(time / slot) * slot
    peaks.set(start, Math.max(peaks.get(start) ?? 0, value))
  }
  return [...peaks]
    .sort(([a], [b]) => a - b)
    .map(([start, value]) => ({ label: formatTime(new Date(start)), value }))
}

/** "+25%", "-10%"; sem base para comparar, nada. */
export function change(current = 0, previous = 0): string | undefined {
  if (!previous) return undefined
  const percent = Math.round((100 * (current - previous)) / previous)
  return percent > 0 ? `+${percent}%` : `${percent}%`
}

export function percent(part = 0, whole = 0): string {
  return whole ? `${Math.round((100 * part) / whole)}%` : '—'
}
