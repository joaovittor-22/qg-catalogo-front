import type { components } from '../../../shared/api/generated/schema'

export type Ratings = components['schemas']['AvaliacoesResponse']
export type StoreRatings = components['schemas']['AvaliacoesDaLojaResponse']
export type OrderRating = components['schemas']['AvaliacaoDoPedidoResponse']

export const MAX_COMMENT = 500
export const STAR_LABELS = ['Muito ruim', 'Ruim', 'Regular', 'Boa', 'Ótima']

const averageFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** "4,9" */
export function formatAverage(value: number): string {
  return averageFormatter.format(value)
}

export function describeCount(total: number): string {
  return total === 1 ? '1 avaliação' : `${total.toLocaleString('pt-BR')} avaliações`
}

/** De 5 estrelas a 1, com a fatia de cada uma em porcentagem. */
export function starShares(perStar: number[] = []): { stars: number; percent: number }[] {
  const total = perStar.reduce((sum, count) => sum + count, 0)
  return [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    percent: total ? Math.round(((perStar[stars - 1] ?? 0) / total) * 100) : 0,
  }))
}
