/**
 * Consulta de CEP (ViaCEP), para preencher o endereco automaticamente.
 *
 * Passa pelo servidor em vez de o browser chamar o ViaCEP direto: mantem o
 * acesso HTTP centralizado, evita CORS e deixa o cache num lugar so.
 */
const CACHE = new Map<string, { dados: EnderecoPorCep; expiraEm: number }>()
const TTL_MS = 24 * 60 * 60 * 1000 // CEP muda raramente
const LIMITE_CACHE = 500

export interface EnderecoPorCep {
  cep: string
  rua: string
  bairro: string
  cidade: string
  uf: string
}

interface RespostaViaCep {
  cep?: string
  logradouro?: string
  bairro?: string
  localidade?: string
  uf?: string
  erro?: boolean | string
}

export default defineEventHandler(async (event): Promise<EnderecoPorCep> => {
  const bruto = getRouterParam(event, 'cep') ?? ''
  const digitos = bruto.replace(/\D/g, '')

  if (digitos.length !== 8) {
    throw createError({ statusCode: 400, statusMessage: 'CEP deve ter 8 dígitos.' })
  }

  const emCache = CACHE.get(digitos)
  if (emCache && emCache.expiraEm > Date.now()) {
    return emCache.dados
  }

  let resposta: RespostaViaCep
  try {
    resposta = await $fetch<RespostaViaCep>(`https://viacep.com.br/ws/${digitos}/json/`, {
      timeout: 5000,
    })
  } catch {
    // Servico de terceiro fora do ar nao pode travar o checkout:
    // o cliente ainda consegue digitar o endereco na mao.
    throw createError({
      statusCode: 503,
      statusMessage: 'Não foi possível consultar o CEP agora. Preencha o endereço manualmente.',
    })
  }

  if (resposta.erro) {
    throw createError({ statusCode: 404, statusMessage: 'CEP não encontrado.' })
  }

  const dados: EnderecoPorCep = {
    cep: digitos,
    rua: resposta.logradouro?.trim() ?? '',
    bairro: resposta.bairro?.trim() ?? '',
    cidade: resposta.localidade?.trim() ?? '',
    uf: resposta.uf?.trim().toUpperCase() ?? '',
  }

  if (CACHE.size >= LIMITE_CACHE) {
    CACHE.clear()
  }
  CACHE.set(digitos, { dados, expiraEm: Date.now() + TTL_MS })

  return dados
})
