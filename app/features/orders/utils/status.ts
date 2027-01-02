export type OrderStage = 'pendente' | 'novo' | 'em_separacao' | 'saiu_para_entrega' | 'concluido'

export interface OrderStep {
  key: OrderStage
  label: string
}

/** A API devolve o status em minúsculas; telas antigas comparam em maiúsculas. */
export function normalizeStatus(status?: string): string {
  return (status ?? '').trim().toLowerCase()
}

export function orderSteps(type?: string): OrderStep[] {
  const pickup = normalizeStatus(type) === 'retirada'
  return [
    { key: 'pendente', label: 'Aguardando a loja' },
    { key: 'novo', label: 'Confirmado' },
    { key: 'em_separacao', label: 'Em separação' },
    { key: 'saiu_para_entrega', label: pickup ? 'Pronto para retirada' : 'Saiu para entrega' },
    { key: 'concluido', label: pickup ? 'Retirado' : 'Entregue' },
  ]
}

export function isFinalStatus(status?: string): boolean {
  return ['concluido', 'cancelado', 'expirado'].includes(normalizeStatus(status))
}

export function statusHeadline(status?: string, type?: string): string {
  const pickup = normalizeStatus(type) === 'retirada'
  switch (normalizeStatus(status)) {
    case 'pendente':
      return 'Aguardando a loja confirmar'
    case 'novo':
      return 'Pedido confirmado'
    case 'em_separacao':
      return 'Separando seu pedido'
    case 'saiu_para_entrega':
      return pickup ? 'Pronto para retirada' : 'Saiu para entrega'
    case 'concluido':
      return 'Pedido finalizado'
    case 'cancelado':
      return 'Pedido cancelado'
    case 'expirado':
      return 'Pedido expirado'
    default:
      return 'Pedido'
  }
}

const PAYMENT_LABELS: Record<string, string> = {
  pix: 'Pix',
  credito: 'Cartão de crédito',
  debito: 'Cartão de débito',
  voucher: 'Voucher (Cartão alimentação)',
  dinheiro: 'Dinheiro',
}

/** As formas que a API aceita, para o lojista escolher. */
export const PAYMENT_OPTIONS = Object.entries(PAYMENT_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export function paymentLabel(value?: string): string {
  return PAYMENT_LABELS[normalizeStatus(value)] ?? value ?? ''
}
