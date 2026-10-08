export interface CartAddition {
  id?: number
  name: string
  price: number
}

export type MissingPreference = 'substituir' | 'reembolsar'

export interface CartLine {
  lineId: string
  productId: number
  name: string
  imageUrl?: string
  unitPrice: number
  quantity: number
  additions: CartAddition[]
  note: string
  missingPreference: MissingPreference
  substituteProductId?: number
  substituteName?: string
}

export type CartDraft = Omit<CartLine, 'lineId'>
