import { describe, expect, it } from 'vitest'
import { formatCurrency } from '../../app/utils/currency'

describe('formatCurrency', () => {
  it('formata valores em real brasileiro', () => {
    expect(formatCurrency(12.5)).toMatch(/R\$\s12,50/)
  })
})
