import fs from 'node:fs/promises'
import openapiTS, { astToString } from 'openapi-typescript'

const source = process.env.NUXT_PUBLIC_OPENAPI_URL
if (!source) {
  throw new Error('Defina NUXT_PUBLIC_OPENAPI_URL antes de gerar os tipos.')
}

const output = await openapiTS(new URL(source))
const schema = astToString(output).replaceAll(
  /\/api\/public\/[^/\s"']+\/(sessao|produtos)/g,
  '/api/public/{slug}/$1',
)
await fs.mkdir(new URL('../shared/api/generated/', import.meta.url), { recursive: true })
await fs.writeFile(new URL('../shared/api/generated/schema.ts', import.meta.url), schema)
