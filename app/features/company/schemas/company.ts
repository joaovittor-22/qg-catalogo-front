import { z } from '~/utils/zod'

export const companySchema = z
  .object({
    nomeFantasia: z.string().trim().min(2, 'Informe o nome da loja'),
    razaoSocial: z.string().trim(),
    cnpj: z.string().trim(),
    descricao: z.string().trim().max(500),
    logoUrl: z.union([z.url('Informe uma URL válida'), z.literal('')]),
    whatsapp: z.string().trim(),
    telefone: z.string().trim(),
    email: z.union([z.literal(''), z.email('E-mail inválido')]),
    instagram: z.string().trim(),
    cep: z.string().trim(),
    rua: z.string().trim(),
    numero: z.string().trim(),
    complemento: z.string().trim(),
    bairro: z.string().trim(),
    cidade: z.string().trim(),
    uf: z.string().trim().max(2),
    pedidoMinimo: z.coerce.number().min(0),
    freteGratisAPartir: z.coerce.number().min(0),
    aceitaRetirada: z.boolean(),
    tempoEstimadoMin: z.coerce.number().int().min(0),
    tempoEstimadoMax: z.coerce.number().int().min(0),
  })
  .superRefine((value, context) => {
    if (value.tempoEstimadoMax < value.tempoEstimadoMin)
      context.addIssue({
        code: 'custom',
        path: ['tempoEstimadoMax'],
        message: 'Deve ser maior ou igual ao tempo mínimo.',
      })
  })

export type CompanyForm = z.infer<typeof companySchema>
