export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number | undefined,
    public readonly code: string | undefined,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function statusMessage(status?: number): string {
  if (status === 400 || status === 422) return 'Revise os dados informados e tente novamente.'
  if (status === 401) return 'Sua sessão expirou. Entre novamente.'
  if (status === 403) return 'Você não tem permissão para esta ação.'
  if (status === 404) return 'O conteúdo solicitado não foi encontrado.'
  if (status === 409) return 'Os dados foram alterados. Atualize a página e tente novamente.'
  if (status !== undefined && status >= 500) return 'O serviço está indisponível no momento.'
  return 'Não foi possível concluir a solicitação.'
}

export function normalizeApiError(error: unknown, status?: number, data?: unknown): ApiError {
  if (error instanceof ApiError) return error

  const payload = isRecord(data) ? data : undefined
  const code = typeof payload?.code === 'string' ? payload.code : undefined
  return new ApiError(statusMessage(status), status, code, data)
}
