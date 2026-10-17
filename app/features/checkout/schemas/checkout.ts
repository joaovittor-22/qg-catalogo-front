import { z } from 'zod'
import { onlyDigits } from '~/utils/phone'

export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, 'Informe seu nome.').max(160),
    phone: z
      .string()
      .refine((value) => onlyDigits(value).length >= 10, 'Informe um telefone válido.'),
    /** Opcional: só para receber o acompanhamento do pedido por e-mail. */
    email: z
      .string()
      .trim()
      .max(190)
      .refine((value) => !value || /^\S+@\S+\.\S+$/.test(value), 'Informe um e-mail válido.')
      .optional(),
    type: z.enum(['entrega', 'retirada']),
    payment: z.string().min(1, 'Escolha uma forma de pagamento.'),
    changeFor: z.union([z.string(), z.number().nonnegative()]).optional(),
    cep: z.string().max(9).optional(),
    street: z.string().max(200).optional(),
    number: z
      .string()
      .max(20, 'Digite apenas o número ou uma identificação curta, com até 20 caracteres.')
      .optional(),
    complement: z.string().max(120).optional(),
    district: z.string().max(120).optional(),
    city: z.string().max(120).optional(),
    state: z.string().max(2).optional(),
    reference: z.string().max(200).optional(),
    orderNote: z.string().max(1000).optional(),
  })
  .superRefine((value, context) => {
    if (value.type !== 'entrega') return
    for (const [field, label] of [
      ['street', 'rua'],
      ['number', 'número'],
      ['district', 'bairro'],
      ['city', 'cidade'],
      ['state', 'UF'],
    ] as const) {
      if (!value[field]?.trim())
        context.addIssue({ code: 'custom', path: [field], message: `Informe ${label}.` })
    }
  })

export type CheckoutValues = z.infer<typeof checkoutSchema>
