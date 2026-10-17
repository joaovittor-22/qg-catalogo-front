import { repassarPublico } from '~~/server/utils/repassar-publico'

export default defineEventHandler(async (event) => {
  await repassarPublico(event, '/api/auth/senha/redefinir')
  setResponseStatus(event, 204)
  return null
})
