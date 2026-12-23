import { z } from '~/utils/zod'
import { MAX_STEP } from '../utils/measure'

const STEP_MESSAGE = `Informe um número inteiro de 1 a ${MAX_STEP.toLocaleString('pt-BR')}.`

/** Campos do jeito de vender, iguais no produto da loja e no catálogo da plataforma. */
export const saleUnitFields = {
  unidadeVenda: z.enum(['UNIDADE', 'KG', 'CEM_GRAMAS', 'LITRO', 'METRO']),
  passo: z.number().optional(),
}

export function requireStep(
  value: { unidadeVenda: string; passo?: number },
  context: z.RefinementCtx,
) {
  if (value.unidadeVenda === 'UNIDADE') return
  const step = value.passo ?? 0
  if (!Number.isInteger(step) || step < 1 || step > MAX_STEP)
    context.addIssue({ code: 'custom', path: ['passo'], message: STEP_MESSAGE })
}
