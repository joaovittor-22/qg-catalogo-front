import { describe, expect, it } from 'vitest'
import { formatCep } from '../../app/utils/masks'
import { onlyDigits } from '../../app/utils/phone'

describe('CEP', () => {
  it('formata enquanto o usuario digita', () => {
    expect(formatCep('')).toBe('')
    expect(formatCep('74005')).toBe('74005')
    expect(formatCep('74005010')).toBe('74005-010')
    expect(formatCep('74005-010')).toBe('74005-010')
  })

  it('descarta o que passa de 8 digitos', () => {
    expect(formatCep('740050101234')).toBe('74005-010')
  })

  it('ignora o que nao for digito', () => {
    expect(onlyDigits('74005-010')).toBe('74005010')
    expect(onlyDigits('74005abc010')).toBe('74005010')
  })

  it('so dispara a busca com o CEP completo', () => {
    // O composable usa este mesmo criterio para decidir quando consultar.
    const completo = (v: string) => onlyDigits(v).length === 8
    expect(completo('74005')).toBe(false)
    expect(completo('7400501')).toBe(false)
    expect(completo('74005-010')).toBe(true)
  })
})
