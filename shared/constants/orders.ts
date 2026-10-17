export const ORDER_STATUSES = [
  { value: '', label: 'Todos', count: undefined },
  { value: 'NOVO', label: 'Novos', count: 'novo' },
  { value: 'EM_SEPARACAO', label: 'Em separação', count: 'emSeparacao' },
  { value: 'SAIU_PARA_ENTREGA', label: 'Saiu para entrega', count: 'saiuParaEntrega' },
  { value: 'CONCLUIDO', label: 'Concluídos', count: 'concluido' },
  { value: 'CANCELADO', label: 'Cancelados', count: 'cancelado' },
  // Auditoria de abandono: fora da contagem, não é trabalho a fazer.
  { value: 'PENDENTE', label: 'Pendentes', count: undefined },
] as const

export function orderStatusLabel(status?: string) {
  // A API devolve o status em minúsculas.
  const normalized = status?.toUpperCase()
  if (normalized === 'EXPIRADO') return 'Expirado'
  if (normalized === 'PENDENTE') return 'Pendente'
  return (
    ORDER_STATUSES.find((item) => item.value && item.value === normalized)?.label ??
    status?.replaceAll('_', ' ') ??
    'Sem status'
  )
}
