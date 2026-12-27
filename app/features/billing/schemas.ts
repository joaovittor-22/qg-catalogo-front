import { z } from '~/utils/zod'
import type { components } from '../../../shared/api/generated/schema'
import { onlyDigits } from '~/utils/phone'
import { cvvLength, detectBrand, isExpiryValid, isValidLuhn, parseExpiry } from './utils/card'
import { isValidDocument } from './utils/documents'

type Plan = components['schemas']['PlanoResponse']
type PlanRequest = components['schemas']['PlanoRequest']
type ContractRequest = components['schemas']['ContratarRequest']

// ---------------------------------------------------------------
// Plano (super admin)
// ---------------------------------------------------------------

export const planSchema = z
  .object({
    nome: z.string().trim().min(2, 'Informe o nome do plano.').max(80, 'Use até 80 caracteres.'),
    descricao: z.string().trim().max(300, 'Use até 300 caracteres.').optional(),
    ilimitado: z.boolean(),
    limitePedidosMes: z.number().nullable(),
    dominioProprio: z.boolean(),
    personalizacaoCores: z.boolean(),
    ativo: z.boolean(),
    ordem: z.number().int().min(0),
    gratuito: z.boolean(),
    mensal: z.boolean(),
    valorMensal: z.number().nullable(),
    anual: z.boolean(),
    valorAnual: z.number().nullable(),
    promocao: z.boolean(),
    primeiroMesPercentual: z.number().nullable(),
    indicacao: z.boolean(),
    indicacaoDescontoPercentual: z.number().nullable(),
  })
  .superRefine((plan, ctx) => {
    if (!plan.ilimitado && (!plan.limitePedidosMes || plan.limitePedidosMes < 1))
      ctx.addIssue({
        code: 'custom',
        path: ['limitePedidosMes'],
        message: 'Informe um limite de pelo menos 1 pedido.',
      })
    if (plan.gratuito) return
    if (!plan.mensal && !plan.anual)
      ctx.addIssue({
        code: 'custom',
        path: ['mensal'],
        message: 'Ofereça o plano no período mensal, no anual ou nos dois.',
      })
    if (plan.mensal && !(plan.valorMensal && plan.valorMensal > 0))
      ctx.addIssue({
        code: 'custom',
        path: ['valorMensal'],
        message: 'Informe o valor mensal.',
      })
    if (plan.anual && !(plan.valorAnual && plan.valorAnual > 0))
      ctx.addIssue({ code: 'custom', path: ['valorAnual'], message: 'Informe o valor anual.' })
    if (!plan.mensal) return
    const isPercent = (value: number | null) =>
      value !== null && Number.isInteger(value) && value >= 1 && value <= 99
    if (plan.promocao && !isPercent(plan.primeiroMesPercentual))
      ctx.addIssue({
        code: 'custom',
        path: ['primeiroMesPercentual'],
        message: 'Informe um percentual de 1 a 99.',
      })
    if (plan.indicacao && !isPercent(plan.indicacaoDescontoPercentual))
      ctx.addIssue({
        code: 'custom',
        path: ['indicacaoDescontoPercentual'],
        message: 'Informe um percentual de 1 a 99.',
      })
  })
export type PlanForm = z.infer<typeof planSchema>

export function emptyPlanForm(): PlanForm {
  return {
    nome: '',
    descricao: '',
    ilimitado: false,
    limitePedidosMes: 100,
    dominioProprio: false,
    personalizacaoCores: false,
    ativo: true,
    ordem: 10,
    gratuito: false,
    mensal: true,
    valorMensal: null,
    anual: false,
    valorAnual: null,
    promocao: false,
    primeiroMesPercentual: null,
    indicacao: false,
    indicacaoDescontoPercentual: null,
  }
}

export function planToForm(plan: Plan): PlanForm {
  const price = (period: string) => plan.precos?.find((p) => p.periodo === period)?.valor ?? null
  return {
    nome: plan.nome ?? '',
    descricao: plan.descricao ?? '',
    ilimitado: plan.limitePedidosMes == null,
    limitePedidosMes: plan.limitePedidosMes ?? 100,
    dominioProprio: Boolean(plan.dominioProprio),
    personalizacaoCores: Boolean(plan.personalizacaoCores),
    ativo: plan.ativo !== false,
    ordem: plan.ordem ?? 0,
    gratuito: Boolean(plan.gratuito),
    mensal: price('mensal') !== null,
    valorMensal: price('mensal'),
    anual: price('anual') !== null,
    valorAnual: price('anual'),
    promocao: plan.primeiroMesPercentual != null,
    primeiroMesPercentual: plan.primeiroMesPercentual ?? null,
    indicacao: plan.indicacaoDescontoPercentual != null,
    indicacaoDescontoPercentual: plan.indicacaoDescontoPercentual ?? null,
  }
}

export function formToPlanRequest(form: PlanForm): PlanRequest {
  const precos: NonNullable<PlanRequest['precos']> = []
  if (!form.gratuito && form.mensal && form.valorMensal)
    precos.push({ periodo: 'mensal', valor: form.valorMensal })
  if (!form.gratuito && form.anual && form.valorAnual)
    precos.push({ periodo: 'anual', valor: form.valorAnual })
  const monthly = !form.gratuito && form.mensal
  return {
    nome: form.nome.trim(),
    descricao: form.descricao?.trim() || undefined,
    limitePedidosMes: form.ilimitado ? undefined : (form.limitePedidosMes ?? undefined),
    dominioProprio: form.dominioProprio,
    personalizacaoCores: form.personalizacaoCores,
    ativo: form.ativo,
    ordem: form.ordem,
    precos,
    // Os dois benefícios só existem no plano mensal.
    primeiroMesPercentual:
      monthly && form.promocao ? (form.primeiroMesPercentual ?? undefined) : undefined,
    indicacaoDescontoPercentual:
      monthly && form.indicacao ? (form.indicacaoDescontoPercentual ?? undefined) : undefined,
  }
}

// ---------------------------------------------------------------
// Pagamento (lojista)
// ---------------------------------------------------------------

export type PaymentMethod = 'pix' | 'boleto' | 'cartao'

export const checkoutSchema = z
  .object({
    metodo: z.enum(['pix', 'boleto', 'cartao']),
    pagadorNome: z.string().trim().min(3, 'Informe o nome completo ou a razão social.'),
    documento: z.string().refine(isValidDocument, 'CPF ou CNPJ inválido.'),
    email: z.union([z.literal(''), z.email('E-mail inválido.')]),
    cartaoNumero: z.string(),
    titular: z.string(),
    validade: z.string(),
    cvv: z.string(),
    parcelas: z.number().int().min(1).max(12),
  })
  .superRefine((form, ctx) => {
    if (form.metodo !== 'cartao') return
    const brand = detectBrand(form.cartaoNumero)
    if (!isValidLuhn(form.cartaoNumero))
      ctx.addIssue({
        code: 'custom',
        path: ['cartaoNumero'],
        message: 'Número de cartão inválido.',
      })
    if (form.titular.trim().length < 3)
      ctx.addIssue({
        code: 'custom',
        path: ['titular'],
        message: 'Informe o nome impresso no cartão.',
      })
    if (!isExpiryValid(form.validade))
      ctx.addIssue({ code: 'custom', path: ['validade'], message: 'Validade inválida ou vencida.' })
    if (onlyDigits(form.cvv).length !== cvvLength(brand))
      ctx.addIssue({
        code: 'custom',
        path: ['cvv'],
        message: `O código de segurança tem ${cvvLength(brand)} dígitos.`,
      })
  })
export type CheckoutForm = z.infer<typeof checkoutSchema>

export function emptyCheckoutForm(): CheckoutForm {
  return {
    metodo: 'pix',
    pagadorNome: '',
    documento: '',
    email: '',
    cartaoNumero: '',
    titular: '',
    validade: '',
    cvv: '',
    parcelas: 1,
  }
}

export function formToContractRequest(
  planId: number,
  period: 'mensal' | 'anual',
  form: CheckoutForm,
): ContractRequest {
  const expiry = parseExpiry(form.validade)
  return {
    planoId: planId,
    periodo: period,
    metodo: form.metodo,
    pagador: {
      nome: form.pagadorNome.trim(),
      documento: onlyDigits(form.documento),
      email: form.email || undefined,
    },
    cartao:
      form.metodo === 'cartao' && expiry
        ? {
            numero: onlyDigits(form.cartaoNumero),
            titular: form.titular.trim(),
            mes: expiry.month,
            ano: expiry.year,
            cvv: onlyDigits(form.cvv),
          }
        : undefined,
    parcelas: form.metodo === 'cartao' ? form.parcelas : undefined,
  }
}
