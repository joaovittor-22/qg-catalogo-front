import { describe, expect, it } from 'vitest'
import {
  bestDiscount,
  cartGoal,
  couponDiscount,
  couponValue,
  describeGoal,
} from '../../app/features/coupons/coupons'
import type { StoreCoupon } from '../../app/features/storefront/types'

const fixed: StoreCoupon = { id: 1, tipo: 'VALOR', valor: 30, minimo: 119 }
const percent: StoreCoupon = { id: 2, tipo: 'PERCENTUAL', valor: 10, minimo: 50, teto: 8 }
const text = (value: string) => value.replace(/\s/g, ' ')

describe('cupons', () => {
  it('só desconta a partir do mínimo, com o teto do percentual', () => {
    expect(couponDiscount(fixed, 118.99)).toBe(0)
    expect(couponDiscount(fixed, 119)).toBe(30)
    expect(couponDiscount(percent, 55.55)).toBe(5.56)
    expect(couponDiscount(percent, 100)).toBe(8)
    expect(couponDiscount(percent, 0)).toBe(0)
  })

  it('vale um só: o que mais desconta', () => {
    expect(bestDiscount([], 200)).toBe(0)
    expect(bestDiscount([percent, fixed], 60)).toBe(6)
    expect(bestDiscount([percent, fixed], 200)).toBe(30)
  })

  it('a sacola mostra primeiro o pedido mínimo, depois o próximo cupom que compensa', () => {
    const all = [fixed, percent]
    expect(cartGoal(all, 40, 20)).toEqual({ kind: 'minimum', missing: 20 })
    expect(cartGoal(all, 40, 40.1)).toMatchObject({ kind: 'coupon', missing: 9.9, reward: '10%' })
    expect(cartGoal(all, 40, 60)).toMatchObject({ kind: 'coupon', missing: 59 })
    expect(cartGoal(all, 40, 119)).toEqual({ kind: 'reached' })
    expect(cartGoal([], 0, 10)).toBeUndefined()
    // Um cupom mais caro que desconta menos não vira meta.
    expect(cartGoal([fixed, { ...fixed, id: 3, valor: 5, minimo: 300 }], 0, 150)).toEqual({
      kind: 'reached',
    })
  })

  it('descreve sem centavos à toa', () => {
    expect(text(couponValue(fixed))).toBe('R$ 30')
    expect(text(couponValue({ ...fixed, valor: 7.5 }))).toBe('R$ 7,50')
    expect(couponValue({ ...percent, valor: 12.5 })).toBe('12,5%')
    expect(text(describeGoal({ kind: 'minimum', missing: 20 }))).toBe(
      'Adicione R$ 20,00 para atingir o valor mínimo',
    )
  })
})
