import { describe, expect, it } from 'vitest'
import { checkoutSchema } from '../../app/features/checkout/schemas/checkout'

const base = {
  name: 'Maria Souza',
  phone: '(62) 98111-2222',
  type: 'retirada' as const,
  payment: 'pix',
}

describe('checkout: e-mail opcional para o acompanhamento', () => {
  it('aceita sem e-mail e com e-mail vazio', () => {
    expect(checkoutSchema.safeParse(base).success).toBe(true)
    expect(checkoutSchema.safeParse({ ...base, email: '' }).success).toBe(true)
  })

  it('aceita um e-mail válido e recusa um inválido com mensagem', () => {
    expect(checkoutSchema.safeParse({ ...base, email: 'maria@email.com' }).success).toBe(true)
    const invalido = checkoutSchema.safeParse({ ...base, email: 'maria@' })
    expect(invalido.success).toBe(false)
    expect(invalido.error?.issues[0]?.message).toBe('Informe um e-mail válido.')
  })
})
