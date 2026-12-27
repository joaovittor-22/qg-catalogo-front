import type { components } from '../../../shared/api/generated/schema'

export type Origin = components['schemas']['OrigemRequest']

const KEY = 'mesa:origem'
const VISIT_KEY = 'mesa:visita-site'
const VALID_FOR = 30 * 86_400_000

const clip = (value: string | null | undefined) => value?.trim().slice(0, 200) || undefined

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/**
 * De onde a pessoa chegou, só com rótulos: o que o link do anúncio diz (utm) e o site anterior. O
 * código de clique do Google ou da Meta serve para saber que foi anúncio, e não é guardado.
 */
export function readOrigin(href: string, referrer: string): Origin {
  const { hostname, pathname, searchParams } = new URL(href)
  const from = hostOf(referrer)
  const external = from && from !== hostname.replace(/^www\./, '') ? from : undefined
  const googleAd = ['gclid', 'gbraid', 'wbraid'].some((name) => searchParams.has(name))
  const source = clip(searchParams.get('utm_source'))
  return {
    fonte:
      source ??
      (googleAd ? 'google' : searchParams.has('fbclid') && !external ? 'facebook' : undefined),
    midia: clip(searchParams.get('utm_medium')) ?? (googleAd ? 'cpc' : undefined),
    campanha: clip(searchParams.get('utm_campaign')),
    referencia: clip(external),
    pagina: clip(pathname),
  }
}

/** Se a visita diz de onde veio; quem digitou o endereço não diz. */
const known = (origin?: Origin) => Boolean(origin?.fonte || origin?.midia || origin?.referencia)

/** Vale a primeira origem conhecida, por 30 dias: quem volta depois ainda veio daquele anúncio. */
export function firstOrigin(
  stored: { em: number; origem: Origin } | undefined,
  current: Origin,
  now: number,
) {
  const keep = stored && now - stored.em < VALID_FOR && (known(stored.origem) || !known(current))
  return keep ? stored : { em: now, origem: current }
}

function stored(): { em: number; origem: Origin } | undefined {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return typeof value?.em === 'number' && value.origem ? value : undefined
  } catch {
    return undefined
  }
}

/** A origem que vai junto com o cadastro da loja. */
export function savedOrigin(): Origin | undefined {
  return import.meta.client ? stored()?.origem : undefined
}

/** Nas páginas de venda: guarda a primeira origem e conta uma visita por aba. */
export function useOriginVisit() {
  onMounted(() => {
    const current = readOrigin(location.href, document.referrer)
    try {
      localStorage.setItem(KEY, JSON.stringify(firstOrigin(stored(), current, Date.now())))
      if (sessionStorage.getItem(VISIT_KEY)) return
      sessionStorage.setItem(VISIT_KEY, '1')
    } catch {
      // Sem armazenamento (aba restrita), só conta a visita.
    }
    void fetch('/api/site/visita', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(current),
    }).catch(() => undefined)
  })
}
