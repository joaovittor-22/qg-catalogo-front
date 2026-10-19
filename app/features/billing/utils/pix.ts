/**
 * Prazo do Pix na tela. O da contratação vale 30 minutos: contagem regressiva ("29:41"). O da
 * renovação vale dias (até o fim da carência): a data e a hora em que deixa de valer.
 */
export function pixDeadline(
  expiresAt: string | undefined,
  now: number,
): { label: string; value: string } | null {
  if (!expiresAt) return null
  const end = Date.parse(expiresAt)
  if (Number.isNaN(end)) return null
  const ms = Math.max(0, end - now)
  if (ms <= 60 * 60 * 1000) {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return {
      label: 'Expira em',
      value: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
    }
  }
  const when = new Date(end)
  const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(when)
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(when)
  return { label: 'Vale até', value: `${date} às ${time}` }
}
