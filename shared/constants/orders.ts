export const ORDER_STATUSES = [
  { value: '', label: 'Todos', count: undefined },
  { value: 'NOVO', label: 'Novos', count: 'novo' },
  { value: 'EM_SEPARACAO', label: 'Em separação', count: 'emSeparacao' },
  { value: 'SAIU_PARA_ENTREGA', label: 'Saiu para entrega', count: 'saiuParaEntrega' },
  { value: 'CONCLUIDO', label: 'Concluídos', count: 'concluido' },
  { value: 'CANCELADO', label: 'Cancelados', count: 'cancelado' },
] as const

export function orderStatusLabel(status?: string) {
  return (
    ORDER_STATUSES.find((item) => item.value === status)?.label ??
    status?.replaceAll('_', ' ') ??
    'Sem status'
  )
}
