import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Versões em vigor dos termos e da política (sem o texto), para o cadastro. */
export default defineEventHandler((event) =>
  upstreamFetch<components['schemas']['ResumoResponse'][]>(event, '/api/legal'),
)
