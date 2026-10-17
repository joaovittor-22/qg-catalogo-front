/** A mensagem de regra de negócio que a API mandou, ou o texto padrão da tela. */
export function errorMessage(error: unknown, fallback: string): string {
  const body = (error as { data?: { message?: unknown; data?: { message?: unknown } } } | null)
    ?.data
  const message = body?.data?.message ?? body?.message
  return typeof message === 'string' && message ? message : fallback
}
