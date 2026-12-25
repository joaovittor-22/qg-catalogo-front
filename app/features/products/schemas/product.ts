import { z } from '~/utils/zod'
import { informationField } from './information'
import { requireStep, saleUnitFields } from './sale-unit'

export const productSchema = z
  .object({
    nome: z.string().trim().min(2, 'Informe o nome do produto'),
    descricao: z.string().trim().max(160, 'Use até 160 caracteres').optional(),
    categoriaId: z.number().int().positive('Selecione uma categoria'),
    preco: z.number().nonnegative('Informe um preço válido'),
    precoPromocional: z.number().nonnegative().optional(),
    // Campo de dinheiro apagado vira zero: é o mesmo que sem atacado.
    precoAtacado: z
      .number()
      .optional()
      .transform((value) => value || undefined),
    atacadoMinimo: z.number().optional(),
    informacoes: informationField,
    fotoUrl: z.union([z.url('Informe uma URL válida'), z.literal('')]).optional(),
    ativo: z.boolean(),
    destaque: z.boolean(),
    soReembolso: z.boolean(),
    aceitaObservacao: z.boolean().optional(),
    sazonal: z.enum(['ANO_TODO', 'PANETONE', 'CHESTER', 'OVO_DE_PASCOA']).optional(),
    ...saleUnitFields,
    adicionais: z.array(
      z.object({
        nome: z.string().trim().min(1),
        preco: z.number().nonnegative(),
        ordem: z.number().int(),
      }),
    ),
  })
  .superRefine((value, context) => {
    requireStep(value, context)
    if (value.precoPromocional !== undefined && value.precoPromocional >= value.preco)
      context.addIssue({
        code: 'custom',
        path: ['precoPromocional'],
        message: 'O promocional deve ser menor que o preço.',
      })
    const problem = wholesaleProblem(value)
    if (problem) context.addIssue({ code: 'custom', path: ['precoAtacado'], message: problem })
  })

function wholesaleProblem(value: {
  preco: number
  precoPromocional?: number
  precoAtacado?: number
  atacadoMinimo?: number
}): string | undefined {
  const { precoAtacado: price, atacadoMinimo: minimum } = value
  if (price === undefined && minimum === undefined) return
  if (price === undefined || minimum === undefined)
    return 'Informe o preço de atacado e a partir de quantas unidades ele vale.'
  if (!Number.isInteger(minimum) || minimum < 2 || minimum > 999)
    return 'O atacado começa em um número inteiro de 2 a 999.'
  if (price >= (value.precoPromocional || value.preco))
    return 'O preço de atacado deve ser menor que o preço unitário.'
}

export type ProductFormValue = z.infer<typeof productSchema>
