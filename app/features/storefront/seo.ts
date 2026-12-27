import type { StoreInfo, StoreType } from './types'

const MAX_DESCRIPTION = 160

function shorten(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= MAX_DESCRIPTION) return clean
  return `${clean.slice(0, MAX_DESCRIPTION - 1).replace(/\s+\S*$/, '')}…`
}

/** Como a loja aparece no buscador. A PUBLICA não vende: ali o preço é médio, e não uma oferta. */
export function storeSeo(store: StoreInfo, type: StoreType | undefined, view?: string) {
  const name = store.nomeFantasia ?? 'Cardápio'
  if (type === 'PUBLICA')
    return {
      title: view ? `${view} — ${name}` : `${name} — Lista de compras com preços de mercado`,
      description: shorten(
        `Monte sua lista de compras no ${name} com preços médios de supermercado e envie pelo WhatsApp para o mercado que você escolher. Grátis e sem cadastro.`,
      ),
    }
  return {
    title: view ? `${view} — ${name}` : `${name} — Cardápio online e pedidos pelo WhatsApp`,
    description: shorten(
      store.descricao?.trim() ||
        `Veja o cardápio de ${name}, monte o pedido no celular e envie pelo WhatsApp.`,
    ),
  }
}

/** Dados estruturados da loja: comércio, se ela vende; a PUBLICA é só um site de lista de compras. */
export function storeData(
  store: StoreInfo,
  type: StoreType | undefined,
  url: string,
  description: string,
) {
  const common = { name: store.nomeFantasia, url, description }
  return type === 'PUBLICA'
    ? { '@type': 'WebSite', ...common, inLanguage: 'pt-BR' }
    : { '@type': 'Store', ...common, ...(store.logoUrl ? { image: store.logoUrl } : {}) }
}
