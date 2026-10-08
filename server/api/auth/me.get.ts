import { adminToken, upstreamFetch } from '~~/server/utils/upstream'

export default defineEventHandler((event) =>
  upstreamFetch<Record<string, unknown>>(event, '/api/auth/eu', adminToken(event)),
)
