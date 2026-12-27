import type { H3Event } from 'h3'
import { FetchError } from 'ofetch'
import { adminToken, businessMessage, upstreamFetch } from './upstream'

const MAX_BYTES = 5 * 1024 * 1024

/** Repassa à API a imagem do campo `arquivo`. Quem confere se é imagem mesmo é a API. */
export function forwardImage<T>(event: H3Event, path: string): Promise<T> {
  return forwardFile<T>(event, path, 'Envie uma imagem de até 5 MB.', 'imagem')
}

/** Sem `name`, vai o nome que a pessoa deu ao arquivo; a API limpa. */
export async function forwardFile<T>(
  event: H3Event,
  path: string,
  invalid: string,
  name?: string,
): Promise<T> {
  const token = adminToken(event)
  const file = (await readMultipartFormData(event))?.find((part) => part.name === 'arquivo')
  if (!file?.data.length || file.data.length > MAX_BYTES)
    throw createError({
      statusCode: 422,
      statusMessage: 'Arquivo inválido',
      data: { message: invalid },
    })
  const body = new FormData()
  body.append(
    'arquivo',
    new Blob([new Uint8Array(file.data)], { type: file.type ?? 'application/octet-stream' }),
    name ?? file.filename ?? 'arquivo',
  )
  try {
    return await upstreamFetch<T>(event, path, token, { method: 'POST', body })
  } catch (error) {
    if (!(error instanceof FetchError)) throw error
    throw createError({
      statusCode: error.statusCode ?? 502,
      statusMessage:
        error.statusCode === 401 ? 'Sessão expirada' : 'Não foi possível enviar o arquivo',
      data: businessMessage(error),
    })
  }
}
