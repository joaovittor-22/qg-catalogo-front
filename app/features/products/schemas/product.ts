import { z } from '~/utils/zod'
import { requireStep, saleUnitFields } from './sale-unit'

export const productSchema = z
  .object({
    nome: z.string().trim().min(2, 'Informe o nome do produto'),
    descricao: z.string().trim().max(500, 'Use até 500 caracteres').optional(),
    categoriaId: z.number().int().positive('Selecione uma categoria'),
    preco: z.number().nonnegative('Informe um preço válido'),
    precoPromocional: z.number().nonnegative().optional(),
    fotoUrl: z.union([z.url('Informe uma URL válida'), z.literal('')]).optional(),
    ativo: z.boolean(),
    destaque: z.boolean(),
    soReembolso: z.boolean(),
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
  })

export type ProductFormValue = z.infer<typeof productSchema>
