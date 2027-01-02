import { phoneToE164Digits } from '~/utils/phone'
import { businessType } from '../company/business-type'
import { instagramHandle } from '../store-menu/store-menu'
import type { CatalogPayload, StoreProfile } from './types'

type Store = Pick<CatalogPayload['store'], 'empresa' | 'tipo' | 'ramo' | 'naBusca'>

const MAX_DESCRIPTION = 160
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function shorten(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= MAX_DESCRIPTION) return clean
  return `${clean.slice(0, MAX_DESCRIPTION - 1).replace(/\s+\S*$/, '')}…`
}

/** "Pão" está em "PAO QUENTE": quem busca não liga para acento nem maiúscula. */
function includesText(text: string, part: string) {
  const plain = (value: string) =>
    value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
  return plain(text).includes(plain(part))
}

/** A página que pode ir para o buscador: a da loja pública, e a de quem vende e autorizou. */
export function isListed({ tipo, naBusca }: Pick<Store, 'tipo' | 'naBusca'>) {
  return tipo === 'PUBLICA' || naBusca === true
}

/**
 * "Açougue em Goiânia/GO (Vila Nova)", como quem busca escreve; sem o tipo quando o nome da loja já
 * diz. Vazio sem a autorização do lojista. Aparece no título, na descrição e no alto da página.
 */
export function whatAndWhere(store: Store) {
  if (store.tipo === 'PUBLICA' || !isListed(store)) return ''
  const { empresa, ramo } = store
  const { search } = businessType(ramo)
  const kind = includesText(empresa.nomeFantasia ?? '', search) ? '' : search
  const city = [empresa.cidade, empresa.uf].filter(Boolean).join('/')
  const place = [city, city && empresa.bairro ? `(${empresa.bairro})` : '']
    .filter(Boolean)
    .join(' ')
  return [kind, place].filter(Boolean).join(' em ')
}

/** O texto do lojista, com o nome e a cidade na frente quando ele não os diz. */
function ownDescription(own: string, name: string, about: string, city = '') {
  if (includesText(own, name) && includesText(own, city)) return own
  return about ? `${name} — ${about}. ${own}` : `${name}: ${own}`
}

/**
 * Como a loja aparece no buscador. O nome vem sempre primeiro, no título e na descrição: é por ele
 * que o cliente procura. A PUBLICA não vende: ali o preço é médio, e não uma oferta.
 */
export function storeSeo(store: Store, view?: string) {
  const name = store.empresa.nomeFantasia ?? 'Cardápio'
  if (store.tipo === 'PUBLICA')
    return {
      title: view ? `${view} — ${name}` : `${name} — Lista de compras com preços de mercado`,
      description: shorten(
        `Monte sua lista de compras no ${name} com preços médios de supermercado e envie pelo WhatsApp para o mercado que você escolher. Grátis e sem cadastro.`,
      ),
    }
  const about = whatAndWhere(store)
  const own = store.empresa.descricao?.trim()
  return {
    title: view
      ? `${view} — ${name}`
      : `${name} — ${about || 'Cardápio online e pedidos pelo WhatsApp'}`,
    description: shorten(
      own
        ? ownDescription(own, name, about, about ? store.empresa.cidade : '')
        : `${name}${about ? ` — ${about}` : ''}. Veja os produtos e os preços, monte o pedido no celular e envie pelo WhatsApp.`,
    ),
  }
}

/** Os dias abertos; a loja aberta sem horário funciona o dia todo. */
function openingHours(store: StoreProfile) {
  return (store.horarios ?? []).flatMap(({ diaSemana, aberto, abreAs, fechaAs }) => {
    const day = WEEKDAYS[(diaSemana ?? 0) - 1]
    if (!aberto || !day) return []
    const allDay = !abreAs || !fechaAs
    return {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: day,
      opens: allDay ? '00:00' : abreAs.slice(0, 5),
      closes: allDay ? '23:59' : fechaAs.slice(0, 5),
    }
  })
}

/** O que só vai para o buscador com a autorização do lojista: onde fica, telefone e horários. */
function businessDetails(store: StoreProfile) {
  const phone = store.telefone || store.whatsapp
  const instagram = instagramHandle(store.instagram)
  const hours = openingHours(store)
  const street = [store.rua, store.numero, store.complemento, store.bairro].filter(Boolean)
  return {
    ...(store.cidade
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: store.rua ? street.join(', ') : undefined,
            addressLocality: store.cidade,
            addressRegion: store.uf,
            postalCode: store.cep,
            addressCountry: 'BR',
          },
        }
      : {}),
    ...(phone ? { telephone: `+${phoneToE164Digits(phone)}` } : {}),
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    ...(instagram ? { sameAs: [`https://www.instagram.com/${instagram}/`] } : {}),
  }
}

/** Dados estruturados da loja: comércio, se ela vende; a PUBLICA é só um site de lista de compras. */
export function storeData(store: Store, url: string, description: string) {
  const { empresa, tipo } = store
  const common = { name: empresa.nomeFantasia, url, description }
  if (tipo === 'PUBLICA') return { '@type': 'WebSite', ...common, inLanguage: 'pt-BR' }
  return {
    '@type': businessType(store.ramo).schema,
    ...common,
    ...(empresa.logoUrl ? { logo: empresa.logoUrl, image: empresa.logoUrl } : {}),
    ...(isListed(store) ? businessDetails(empresa) : {}),
  }
}
