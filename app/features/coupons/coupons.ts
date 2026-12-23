import type { StoreCoupon } from '../storefront/types'
import { formatCurrency } from '~/utils/currency'

/** Desconto sobre os itens, como a API calcula. Aqui é só a prévia: o do pedido vem dela. */
export function couponDiscount(coupon: StoreCoupon, items: number): number {
  if (items <= 0 || items < (coupon.minimo ?? 0)) return 0
  let discount = coupon.valor ?? 0
  if (coupon.tipo === 'PERCENTUAL') {
    discount = Math.round(items * discount) / 100
    if (coupon.teto) discount = Math.min(discount, coupon.teto)
  }
  return Math.min(discount, items)
}

/** Vale um cupom por pedido: o que mais desconta. */
export function bestDiscount(coupons: StoreCoupon[], items: number): number {
  return Math.max(0, ...coupons.map((coupon) => couponDiscount(coupon, items)))
}

/** "R$ 30" sem centavos à toa, "R$ 30,50" ou "10%". */
export function couponValue(coupon: StoreCoupon): string {
  return coupon.tipo === 'PERCENTUAL'
    ? `${(coupon.valor ?? 0).toLocaleString('pt-BR')}%`
    : shortCurrency(coupon.valor ?? 0)
}

export function shortCurrency(value: number): string {
  return formatCurrency(value).replace(/,00$/, '')
}

export type CartGoal =
  { kind: 'minimum' | 'coupon'; missing: number; reward?: string } | { kind: 'reached' } | undefined

/** O próximo passo da sacola: atingir o pedido mínimo, depois o cupom que desconta mais. */
export function cartGoal(coupons: StoreCoupon[], minimum: number, items: number): CartGoal {
  const cents = (value: number) => Math.round(value * 100) / 100
  if (items < minimum) return { kind: 'minimum', missing: cents(minimum - items) }
  const current = bestDiscount(coupons, items)
  const next = coupons
    .filter((coupon) => (coupon.minimo ?? 0) > items)
    .filter((coupon) => couponDiscount(coupon, coupon.minimo ?? 0) > current)
    .sort((a, b) => (a.minimo ?? 0) - (b.minimo ?? 0))[0]
  if (next)
    return {
      kind: 'coupon',
      missing: cents((next.minimo ?? 0) - items),
      reward: couponValue(next),
    }
  return current > 0 ? { kind: 'reached' } : undefined
}

export function describeGoal(goal: NonNullable<CartGoal>): string {
  if (goal.kind === 'reached') return 'Cupom de desconto aplicado'
  const missing = formatCurrency(goal.missing)
  return goal.kind === 'minimum'
    ? `Adicione ${missing} para atingir o valor mínimo`
    : `Adicione ${missing} e economize ${goal.reward}`
}
