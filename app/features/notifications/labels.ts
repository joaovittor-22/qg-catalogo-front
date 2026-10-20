/** Rótulos das notificações do pedido, em português. */
export const EVENTO: Record<string, string> = {
  CONFIRMADO: 'Pedido confirmado',
  ALTERADO: 'Pedido ajustado',
  SAIU_PARA_ENTREGA: 'Saiu para entrega',
  CONCLUIDO: 'Pedido concluído',
  CANCELADO: 'Pedido cancelado',
}

export const CANAL: Record<string, string> = { EMAIL: 'E-mail', WHATSAPP: 'WhatsApp' }

export const SITUACAO: Record<string, { label: string; tone: 'success' | 'danger' | 'neutral' }> = {
  ENVIADA: { label: 'Enviado', tone: 'success' },
  FALHOU: { label: 'Falhou', tone: 'danger' },
  IGNORADA: { label: 'Não enviado', tone: 'neutral' },
}
