/** A mensagem de regra de negócio que a API mandou, ou o texto padrão da tela. */
export function errorMessage(error: unknown, fallback: string): string {
  const body = (error as { data?: { message?: unknown; data?: { message?: unknown } } } | null)
    ?.data
  const message = body?.data?.message ?? body?.message
  return typeof message === 'string' && message ? message : fallback
}

/**
 * A mensagem da API quando a loja passou da franquia de pedidos do plano (codigo
 * LIMITE_DO_PLANO): diz quanto usou, o limite e quando renova. Outros erros: undefined.
 */
export function planLimitMessage(error: unknown): string | undefined {
  const body = (
    error as {
      data?: { codigo?: unknown; message?: unknown; data?: { codigo?: unknown; message?: unknown } }
    } | null
  )?.data
  const data = body?.data ?? body
  return data?.codigo === 'LIMITE_DO_PLANO' && typeof data.message === 'string' && data.message
    ? data.message
    : undefined
}
