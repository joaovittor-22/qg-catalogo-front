import { z } from '~/utils/zod'
import { informationField } from '~/features/products/schemas/information'
import { requireStep, saleUnitFields } from '~/features/products/schemas/sale-unit'
import { PASSWORD_MESSAGE, isStrongPassword } from '~/utils/password'

export const tenantSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use letras minúsculas, números e hífens.'),
  nome: z.string().trim().min(2),
  adminNome: z.string().trim().min(2),
  adminEmail: z.email('E-mail inválido'),
  adminSenha: z.string().refine(isStrongPassword, PASSWORD_MESSAGE),
})
export const catalogCategorySchema = z.object({
  nome: z.string().trim().min(2),
  ordem: z.coerce.number().int().min(0),
  ativo: z.boolean(),
})
export const catalogProductSchema = z
  .object({
    nome: z.string().trim().min(2),
    descricao: z.string().trim().max(160, 'Use até 160 caracteres').optional(),
    informacoes: informationField,
    categoriaId: z.coerce.number().int().positive(),
    precoSugerido: z.coerce.number().nonnegative(),
    fotoUrl: z.union([z.url('URL inválida'), z.literal('')]).optional(),
    ativo: z.boolean(),
    ...saleUnitFields,
  })
  .superRefine(requireStep)
export type TenantForm = z.infer<typeof tenantSchema>
export type CatalogCategoryForm = z.infer<typeof catalogCategorySchema>
export type CatalogProductForm = z.infer<typeof catalogProductSchema>
