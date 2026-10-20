import { FetchError } from 'ofetch'
import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Cadastro do lojista: cria a loja e já abre a sessão, como o login. */
export default defineEventHandler(async (event) => {
  const body = await readBody<components['schemas']['CadastroRequest']>(event)
  let session: components['schemas']['LoginResponse']
  try {
    session = await upstreamFetch<components['schemas']['LoginResponse']>(
      event,
      '/api/auth/cadastro',
      undefined,
      { method: 'POST', body },
    )
  } catch (error) {
    if (error instanceof FetchError) {
      // Dado inválido (422), CNPJ ou e-mail já cadastrados (409) e excesso de tentativas
      // (429) trazem uma mensagem escrita para a pessoa ler.
      const status = error.statusCode ?? 502
      const message = (error.data as { message?: unknown } | undefined)?.message
      throw createError({
        statusCode: status,
        statusMessage: 'Não foi possível concluir o cadastro',
        data:
          [409, 422, 429].includes(status) && typeof message === 'string' ? { message } : undefined,
      })
    }
    throw error
  }
  if (!session.token)
    throw createError({ statusCode: 502, statusMessage: 'Resposta de cadastro inválida' })
  setCookie(event, 'admin_session', session.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
    maxAge: session.expiraEmMs ? Math.floor(session.expiraEmMs / 1000) : undefined,
  })
  const { token: _token, ...user } = session
  return user
})
