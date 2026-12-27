import type { components } from '../../../shared/api/generated/schema'
import type { SaleUnit } from '../products/utils/measure'

type Schemas = components['schemas']
export type Supplier = Schemas['FornecedorResponse']
export type PurchaseProduct = Schemas['ProdutoCompraResponse']
export type Purchase = Schemas['PedidoCompraResponse']
export type PurchaseSummary = Schemas['ResumoCompraResponse']
export type PurchaseRequest = Schemas['PedidoCompraRequest']
export type Attachment = Schemas['AnexoResponse']
export type SalesResult = Schemas['ResultadoResponse']
export type Channel = Schemas['EnviarCompraRequest']['canal']

/** Uma linha do pedido enquanto ele é montado. */
export interface PurchaseLine {
  productId: number
  name: string
  unit: SaleUnit
  quantity: number
  /** Zero ou ausente: a loja ainda não sabe quanto o fornecedor cobra. */
  price?: number
}

/** Como se compra: na mesma unidade do preço de venda. */
const UNITS: Record<SaleUnit, { amount: string; price: string }> = {
  UNIDADE: { amount: 'un', price: 'cada' },
  KG: { amount: 'kg', price: 'o kg' },
  CEM_GRAMAS: { amount: '× 100 g', price: 'cada 100 g' },
  LITRO: { amount: 'L', price: 'o litro' },
  METRO: { amount: 'm', price: 'o metro' },
}
export const amountUnit = (unit: SaleUnit = 'UNIDADE') => UNITS[unit].amount
export const priceUnit = (unit: SaleUnit = 'UNIDADE') => UNITS[unit].price

export const CHANNELS: Record<Channel, string> = {
  WHATSAPP: 'WhatsApp',
  EMAIL: 'E-mail',
  OUTRO: 'Outro meio',
}

export const STATUS: Record<
  NonNullable<Purchase['status']>,
  { label: string; tone: 'neutral' | 'success' | 'warning' | 'danger' }
> = {
  RASCUNHO: { label: 'Rascunho', tone: 'neutral' },
  ENVIADO: { label: 'Enviado', tone: 'warning' },
  RECEBIDO: { label: 'Recebido', tone: 'success' },
  CANCELADO: { label: 'Cancelado', tone: 'danger' },
}

export const isOpen = (purchase: Purchase) =>
  purchase.status === 'RASCUNHO' || purchase.status === 'ENVIADO'

/** Em centavos inteiros, como a API. */
export function lineTotal(line: Pick<PurchaseLine, 'quantity' | 'price'>): number {
  return Math.round(Math.round((line.price ?? 0) * 100) * (line.quantity || 0) + 1e-6) / 100
}
export function linesTotal(lines: PurchaseLine[]): number {
  return Math.round(lines.reduce((sum, line) => sum + lineTotal(line) * 100, 0)) / 100
}

export function linesProblem(lines: PurchaseLine[]): string | undefined {
  if (!lines.length) return 'Escolha pelo menos um produto.'
  const wrong = lines.find(
    ({ quantity, unit }) => !(quantity > 0) || (unit === 'UNIDADE' && !Number.isInteger(quantity)),
  )
  if (wrong)
    return wrong.quantity > 0
      ? `“${wrong.name}” é por unidade: use quantidade inteira.`
      : `Informe a quantidade de “${wrong.name}”.`
}

/** Quanto sobra do preço de venda, em reais e em % dele. */
export function margin(salePrice = 0, cost = 0): { value: number; percent: number } | undefined {
  if (salePrice <= 0 || cost <= 0) return undefined
  const value = Math.round((salePrice - cost) * 100) / 100
  return { value, percent: Math.round((100 * value) / salePrice) }
}

export function fileSize(bytes = 0): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
}
