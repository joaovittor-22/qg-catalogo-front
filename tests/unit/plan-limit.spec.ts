import { describe, expect, it } from 'vitest'
import { planLimitMessage } from '~/features/billing/utils/errors'

const MENSAGEM =
  'Limite do plano Grátis atingido: 25 de 25 pedidos confirmados neste mês. O pedido #K7M2P9 não foi confirmado e continua pendente. A franquia renova em 1º de novembro.'

describe('planLimitMessage', () => {
  it('lê a mensagem do limite que o BFF repassa', () => {
    const erro = { data: { data: { codigo: 'LIMITE_DO_PLANO', message: MENSAGEM } } }
    expect(planLimitMessage(erro)).toBe(MENSAGEM)
  })

  it('lê também o corpo direto da API', () => {
    expect(planLimitMessage({ data: { codigo: 'LIMITE_DO_PLANO', message: MENSAGEM } })).toBe(
      MENSAGEM,
    )
  })

  it('ignora outros erros de regra de negócio', () => {
    expect(
      planLimitMessage({ data: { data: { message: 'Este pedido expirou.' } } }),
    ).toBeUndefined()
    expect(planLimitMessage(new Error('rede'))).toBeUndefined()
    expect(planLimitMessage(null)).toBeUndefined()
  })
})
