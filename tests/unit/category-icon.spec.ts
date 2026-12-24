import {
  BeefIcon,
  CandyIcon,
  CroissantIcon,
  DropletIcon,
  MilkIcon,
  PawPrintIcon,
  PencilRulerIcon,
  ShapesIcon,
  ShoppingBasketIcon,
  SoupIcon,
} from '@lucide/vue'
import { describe, expect, it } from 'vitest'
import { categoryIcon } from '../../app/features/categories/icons'

describe('ícone da categoria', () => {
  it.each([
    ['Carnes e Peixes', BeefIcon],
    ['Doces e Sobremesas', CandyIcon],
    ['Frios e Laticínios', MilkIcon],
    ['Massas e Molhos', SoupIcon],
    ['Óleos e Condimentos', DropletIcon],
    ['PADARIA E MATINAIS', CroissantIcon],
    ['Mercearia', ShoppingBasketIcon],
    ['Pet Shop', PawPrintIcon],
    ['Papelaria e Escritório', PencilRulerIcon],
  ])('%s, com ou sem acento e maiúscula', (name, icon) => {
    expect(categoryIcon(name).icon).toBe(icon)
  })

  it('nome que não conhece recebe o ícone neutro', () => {
    expect(categoryIcon('Novidades').icon).toBe(ShapesIcon)
    expect(categoryIcon(undefined).icon).toBe(ShapesIcon)
  })

  it('cada categoria do mercado tem um desenho só dela', () => {
    const names =
      'Mercearia;Pizzas;Carnes e Peixes;Bebidas;Congelados;Doces e Sobremesas;Frios e Laticínios;Higiene e Perfumaria;Hortifrúti;Infantil;Limpeza;Massas e Molhos;Padaria e Matinais;Utilidades Domésticas;Óleos e Condimentos;Pet Shop;Papelaria e Escritório'.split(
        ';',
      )
    const icons = names.map((name) => categoryIcon(name).icon)
    expect(new Set(icons).size).toBe(names.length)
    expect(icons).not.toContain(ShapesIcon)
  })
})
