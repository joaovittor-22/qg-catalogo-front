import { z } from '~/utils/zod'

/** "Sobre o produto": igual no produto da loja e no catálogo da plataforma. */
export const informationField = z.string().trim().max(2000, 'Use até 2000 caracteres').optional()
