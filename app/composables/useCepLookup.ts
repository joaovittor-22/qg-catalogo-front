import { onlyDigits } from '~/utils/phone'
import type { EnderecoPorCep } from '~~/server/api/cep/[cep].get'

/**
 * Preenche o endereco a partir do CEP (RF-C08).
 *
 * Dispara sozinho quando o CEP fica completo, e so uma vez por CEP — digitar
 * e apagar o mesmo numero nao refaz a consulta.
 */
export function useCepLookup(aoEncontrar: (endereco: EnderecoPorCep) => void) {
  const buscando = ref(false)
  const erro = ref<string | null>(null)
  const ultimoConsultado = ref<string | null>(null)

  async function buscar(cep: string) {
    const digitos = onlyDigits(cep)
    if (digitos.length !== 8 || digitos === ultimoConsultado.value) return

    ultimoConsultado.value = digitos
    buscando.value = true
    erro.value = null
    try {
      aoEncontrar(await $fetch<EnderecoPorCep>(`/api/cep/${digitos}`))
    } catch (e: unknown) {
      // Deixa o usuario seguir no preenchimento manual: a busca e um atalho,
      // nao um passo obrigatorio.
      erro.value = mensagemDe(e)
      ultimoConsultado.value = null
    } finally {
      buscando.value = false
    }
  }

  /** Liga a busca a um campo de CEP: consulta assim que ele fica completo. */
  function observar(cep: Ref<string>) {
    watch(cep, (valor) => {
      if (onlyDigits(valor).length === 8) void buscar(valor)
      else erro.value = null
    })
  }

  return { buscando, erro, buscar, observar }
}

function mensagemDe(e: unknown): string {
  if (typeof e === 'object' && e && 'statusMessage' in e) {
    const msg = (e as { statusMessage?: string }).statusMessage
    if (msg) return msg
  }
  return 'Não foi possível consultar o CEP. Preencha o endereço manualmente.'
}
