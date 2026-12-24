import type { Component } from 'vue'
import {
  AppleIcon,
  BabyIcon,
  BeefIcon,
  CakeSliceIcon,
  CandyIcon,
  CarrotIcon,
  CoffeeIcon,
  CookingPotIcon,
  CroissantIcon,
  CupSodaIcon,
  DropletIcon,
  DrumstickIcon,
  FishIcon,
  HamburgerIcon,
  IceCreamConeIcon,
  MilkIcon,
  PawPrintIcon,
  PencilRulerIcon,
  PillIcon,
  PizzaIcon,
  SaladIcon,
  ShapesIcon,
  ShoppingBasketIcon,
  SnowflakeIcon,
  SoapDispenserDropletIcon,
  SoupIcon,
  SprayCanIcon,
  TagIcon,
  WineIcon,
} from '@lucide/vue'

export interface CategoryIcon {
  icon: Component
  /** Cor do desenho; o fundo do círculo é a mesma cor, bem clara. */
  color: string
}

const FALLBACK: CategoryIcon = { icon: ShapesIcon, color: '#155c3b' }

/**
 * A loja escreve o nome da categoria como quiser: o ícone sai das palavras do nome, sem acento. Vale
 * a primeira linha que combinar, por isso o nome mais específico vem antes ("Carnes e Peixes" é carne).
 */
const ICONS: [RegExp, CategoryIcon][] = [
  [/\b(pet|racao|racoes|cachorros?|gatos?)\b/, { icon: PawPrintIcon, color: '#8a5a2b' }],
  [/\b(papelaria|escritorio|escolar)\b/, { icon: PencilRulerIcon, color: '#4338ca' }],
  [/\b(infantil|bebes?|criancas?|kids)\b/, { icon: BabyIcon, color: '#2766a5' }],
  [/\b(ofertas?|promoc\w+|combos?)\b/, { icon: TagIcon, color: '#b42318' }],
  [/\b(pizzas?|esfihas?)\b/, { icon: PizzaIcon, color: '#c2410c' }],
  [/\b(hamburguer\w*|burgers?|lanches?|sanduiches?)\b/, { icon: HamburgerIcon, color: '#a46608' }],
  [/\b(sorvetes?|acai|picoles?|gelatos?)\b/, { icon: IceCreamConeIcon, color: '#a21caf' }],
  [/\b(bolos?|tortas?)\b/, { icon: CakeSliceIcon, color: '#be185d' }],
  [/\b(doces?|sobremesas?|chocolates?|balas?)\b/, { icon: CandyIcon, color: '#be185d' }],
  [/\b(congelad[oa]s?|gelo)\b/, { icon: SnowflakeIcon, color: '#0369a1' }],
  [/\b(frios|laticinios?|queijos?|leites?)\b/, { icon: MilkIcon, color: '#2766a5' }],
  [/\b(oleos?|azeites?|condimentos?|temperos?)\b/, { icon: DropletIcon, color: '#a46608' }],
  [/\b(carnes?|acougue|churrasco)\b/, { icon: BeefIcon, color: '#b42318' }],
  [/\b(frangos?|aves)\b/, { icon: DrumstickIcon, color: '#a46608' }],
  [/\b(peixes?|pescados?|sushi|japones\w*)\b/, { icon: FishIcon, color: '#0369a1' }],
  [/\b(vinhos?|adega|cervejas?|destilados?)\b/, { icon: WineIcon, color: '#9f1239' }],
  [/\b(bebidas?|sucos?|refrigerantes?)\b/, { icon: CupSodaIcon, color: '#c2410c' }],
  [/\b(padaria|paes|pao|matinais|salgados?)\b/, { icon: CroissantIcon, color: '#a46608' }],
  [/\b(cafes?|cafeteria)\b/, { icon: CoffeeIcon, color: '#7c4a21' }],
  [/\b(saladas?|saudaveis|fit|vegan\w*)\b/, { icon: SaladIcon, color: '#1f7047' }],
  [/\b(frutas?)\b/, { icon: AppleIcon, color: '#b42318' }],
  [/\b(horti\w*|feira|verduras?|legumes)\b/, { icon: CarrotIcon, color: '#c2410c' }],
  [/\b(massas?|molhos?|sopas?|caldos?)\b/, { icon: SoupIcon, color: '#b42318' }],
  [
    /\b(higiene|perfumaria|beleza|cuidados?|banho)\b/,
    { icon: SoapDispenserDropletIcon, color: '#7e22ce' },
  ],
  [/\b(limpeza|lavanderia)\b/, { icon: SprayCanIcon, color: '#0f766e' }],
  [/\b(farmacia|medicamentos?|saude)\b/, { icon: PillIcon, color: '#b42318' }],
  [/\b(utilidades|cozinha|casa|pratos?|refeic\w+)\b/, { icon: CookingPotIcon, color: '#475569' }],
  [/\b(mercearia|mercado|cestas?)\b/, { icon: ShoppingBasketIcon, color: '#155c3b' }],
]

export function categoryIcon(name = ''): CategoryIcon {
  const plain = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  return ICONS.find(([words]) => words.test(plain))?.[1] ?? FALLBACK
}
