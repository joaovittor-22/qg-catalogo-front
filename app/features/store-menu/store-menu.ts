import type { StoreProfile } from '../storefront/types'

const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

export interface DayHours {
  /** 1 é segunda, 7 é domingo, como na API. */
  day: number
  label: string
  hours: string
  today: boolean
}

/** O dia da semana no fuso da loja, que pode não ser o de quem olha. */
export function storeWeekday(timeZone: string | undefined, now = new Date()): number {
  const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const weekdayIn = (zone?: string) =>
    new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: zone }).format(now)
  try {
    return names.indexOf(weekdayIn(timeZone)) + 1
  } catch {
    return names.indexOf(weekdayIn()) + 1 // fuso que este navegador não conhece
  }
}

/** Os sete dias; vazio quando a loja não cadastrou horário nenhum. */
export function weekHours(store: StoreProfile, now = new Date()): DayHours[] {
  const registered = store.horarios ?? []
  if (!registered.length) return []
  const today = storeWeekday(store.fuso, now)
  return DAYS.map((label, index) => {
    const day = index + 1
    const found = registered.find((item) => item.diaSemana === day)
    const hours =
      found?.aberto && found.abreAs && found.fechaAs
        ? `${found.abreAs.slice(0, 5)} às ${found.fechaAs.slice(0, 5)}`
        : 'Fechada'
    return { day, label, hours, today: day === today }
  })
}

/** "Avenida T-7, 371 · Setor Oeste · Goiânia/GO"; vazio sem a rua. */
export function storeAddress(store: StoreProfile): string {
  if (!store.rua) return ''
  const street = [store.rua, store.numero].filter(Boolean).join(', ')
  const city = [store.cidade, store.uf].filter(Boolean).join('/')
  return [street, store.complemento, store.bairro, city].filter(Boolean).join(' · ')
}

/** O endereço do perfil, venha ele como "@loja", "loja" ou o link inteiro; vazio se não servir. */
export function instagramHandle(value?: string): string {
  const handle = (value ?? '')
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '')
  return /^[\w.]{1,30}$/.test(handle) ? handle : ''
}
