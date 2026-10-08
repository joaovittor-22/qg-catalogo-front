import { describe, expect, it } from 'vitest'
import { normalizeApiError } from '../../shared/api/errors'

describe('normalizeApiError', () => {
  it('preserva status e código sem expor mensagens internas', () => {
    const error = normalizeApiError(new Error('stack interna'), 404, {
      code: 'LOJA_NAO_ENCONTRADA',
      message: 'detalhe interno',
    })
    expect(error.status).toBe(404)
    expect(error.code).toBe('LOJA_NAO_ENCONTRADA')
    expect(error.message).toBe('O conteúdo solicitado não foi encontrado.')
  })
})
