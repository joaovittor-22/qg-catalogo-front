import type { components } from '../../../shared/api/generated/schema'

export type BusinessType = NonNullable<components['schemas']['CadastroRequest']['ramo']>

interface BusinessTypeInfo {
  value: BusinessType
  /** Na lista de escolha do lojista. */
  label: string
  /** Como quem busca escreve: "padaria em Goiânia". */
  search: string
  /** O tipo no schema.org, que o Google lê. Açougue não tem um próprio. */
  schema: string
}

export const BUSINESS_TYPES: BusinessTypeInfo[] = [
  {
    value: 'MERCADINHO',
    label: 'Mercadinho ou supermercado',
    search: 'Mercado',
    schema: 'GroceryStore',
  },
  { value: 'PADARIA', label: 'Padaria', search: 'Padaria', schema: 'Bakery' },
  { value: 'ACOUGUE', label: 'Açougue', search: 'Açougue', schema: 'Store' },
  { value: 'HORTIFRUTI', label: 'Hortifrúti', search: 'Hortifrúti', schema: 'GroceryStore' },
  { value: 'BEBIDAS', label: 'Loja de bebidas', search: 'Loja de bebidas', schema: 'LiquorStore' },
  {
    value: 'ATACADO',
    label: 'Atacado ou distribuidora',
    search: 'Atacado',
    schema: 'WholesaleStore',
  },
  { value: 'PET_SHOP', label: 'Pet shop', search: 'Pet shop', schema: 'PetStore' },
  { value: 'PAPELARIA', label: 'Papelaria', search: 'Papelaria', schema: 'OfficeEquipmentStore' },
  { value: 'OUTRO', label: 'Outro tipo de comércio', search: 'Loja', schema: 'Store' },
]

const UNKNOWN = BUSINESS_TYPES.at(-1)!

/** Sem tipo escolhido, a loja é só "loja". */
export function businessType(value?: string): BusinessTypeInfo {
  return BUSINESS_TYPES.find((type) => type.value === value) ?? UNKNOWN
}

export function isBusinessType(value: unknown): value is BusinessType {
  return BUSINESS_TYPES.some((type) => type.value === value)
}
