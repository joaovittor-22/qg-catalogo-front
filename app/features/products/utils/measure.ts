import type { components } from '../../../../shared/api/generated/schema'
import { formatCurrency } from '~/utils/currency'

export type SaleUnit = NonNullable<components['schemas']['ProdutoResponse']['unidadeVenda']>

/** Como o produto é vendido: a que se refere o preço e quanto entra a cada toque no "+". */
export interface Measure {
  unit: SaleUnit
  /** Em gramas, mililitros ou centímetros; ausente na venda por unidade. */
  step?: number
}

interface UnitRule {
  base: 'g' | 'ml' | 'cm'
  /** Quantos da medida base o preço cobre. */
  reference: number
  defaultStep: number
  suffix: string
  priceLabel: string
}

const RULES: Record<Exclude<SaleUnit, 'UNIDADE'>, UnitRule> = {
  KG: { base: 'g', reference: 1000, defaultStep: 500, suffix: '/kg', priceLabel: 'Preço do kg' },
  CEM_GRAMAS: {
    base: 'g',
    reference: 100,
    defaultStep: 100,
    suffix: '/100 g',
    priceLabel: 'Preço de 100 g',
  },
  LITRO: {
    base: 'ml',
    reference: 1000,
    defaultStep: 1000,
    suffix: '/L',
    priceLabel: 'Preço do litro',
  },
  METRO: {
    base: 'cm',
    reference: 100,
    defaultStep: 100,
    suffix: '/m',
    priceLabel: 'Preço do metro',
  },
}
const LARGER = { g: [1000, 'kg'], ml: [1000, 'L'], cm: [100, 'm'] } as const

export const MAX_STEP = 50_000
export const SALE_UNIT_OPTIONS: Array<{ label: string; value: SaleUnit }> = [
  { label: 'Unidade', value: 'UNIDADE' },
  { label: 'Quilo (kg)', value: 'KG' },
  { label: '100 gramas', value: 'CEM_GRAMAS' },
  { label: 'Litro', value: 'LITRO' },
  { label: 'Metro', value: 'METRO' },
]

function rule(measure?: Measure): UnitRule | undefined {
  return measure && measure.unit !== 'UNIDADE' && measure.step ? RULES[measure.unit] : undefined
}

export function defaultStep(unit: SaleUnit): number | undefined {
  return unit === 'UNIDADE' ? undefined : RULES[unit].defaultStep
}

export function measureOf(source: { unidadeVenda?: SaleUnit; passo?: number }): Measure {
  const unit = source.unidadeVenda ?? 'UNIDADE'
  return unit === 'UNIDADE' ? { unit } : { unit, step: source.passo ?? defaultStep(unit) }
}

export function stepUnit(unit: SaleUnit): string {
  return unit === 'UNIDADE' ? '' : RULES[unit].base
}

export function isFractional(measure?: Measure): boolean {
  return rule(measure) !== undefined
}

/** Mesma conta da API: em centavos inteiros, e só o total é arredondado. */
export function measuredTotal(price: number, quantity: number, measure?: Measure): number {
  const cents = Math.round(price * 100)
  const sold = rule(measure)
  if (!sold) return (cents * quantity) / 100
  const exact = cents * quantity * (measure?.step ?? 0)
  return Math.floor((2 * exact + sold.reference) / (2 * sold.reference)) / 100
}

/** "500 g", "1,5 kg", "2 L", "50 cm"; sem medida, só o número. */
export function formatAmount(quantity: number, measure?: Measure): string {
  const sold = rule(measure)
  if (!sold) return String(quantity)
  const amount = quantity * (measure?.step ?? 0)
  const [size, name] = LARGER[sold.base]
  return amount < size
    ? `${amount} ${sold.base}`
    : `${(amount / size).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${name}`
}

/** "2× Arroz 5kg" ou "1,5 kg de Banana Prata". */
export function describeItem(quantity: number, name: string, measure?: Measure): string {
  return isFractional(measure)
    ? `${formatAmount(quantity, measure)} de ${name}`
    : `${quantity}× ${name}`
}

/** O que vem colado no preço: "/kg", "/100 g"... */
export function priceSuffix(measure?: Measure): string {
  return rule(measure)?.suffix ?? ''
}

export function priceLabel(measure?: Measure): string {
  return rule(measure)?.priceLabel ?? 'Preço de cada'
}

/** Explica o "+" a quem cadastra: "O cliente adiciona de 500 g em 500 g: R$ 4,50 por vez." */
export function describeStep(price: number, measure: Measure): string {
  const amount = formatAmount(1, measure)
  return `O cliente adiciona de ${amount} em ${amount}: ${formatCurrency(measuredTotal(price, 1, measure))} por vez.`
}
