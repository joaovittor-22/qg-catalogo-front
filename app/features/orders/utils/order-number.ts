/**
 * Número do pedido como o atendente o tem em mãos: digitado, ditado em dois grupos
 * ("K7M 2P9"), copiado da mensagem do WhatsApp (com *negrito*, ```mono``` ou a linha inteira
 * com o rótulo) ou o link do pedido colado (RF-C11).
 */
export function orderNumberFromInput(raw: string): string {
  const cleaned = raw.trim().split('?')[0]?.replace(/\/+$/, '') ?? ''
  const lastSegment = cleaned.slice(cleaned.lastIndexOf('/') + 1)
  return (lastSegment.split(':').pop() ?? '').replace(/[#*`_~\s-]/g, '').toUpperCase()
}
