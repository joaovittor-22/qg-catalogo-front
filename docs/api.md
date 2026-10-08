# API

- Base configurável exclusivamente no servidor por `NUXT_API_BASE`.
- OpenAPI 3.0.1: `/v3/api-docs`; Swagger UI: `/swagger-ui/index.html`.
- Gere os tipos com `NUXT_PUBLIC_OPENAPI_URL=<url> pnpm api:generate`.
- `shared/api/generated/schema.ts` é gerado por `openapi-typescript` e não deve ser editado.

## Fronteira BFF

O navegador acessa somente `/api/*` do Nuxt. O BFF cria a sessão pública por loja e encaminha catálogo, detalhes, substitutos e criação do pedido. No admin, o JWT fica em cookie `HttpOnly`, `SameSite=Lax` e nunca é devolvido ao JavaScript do cliente.

Rotas internas principais:

- `GET /api/storefront/:slug/catalog`
- `GET /api/storefront/:slug/products/:id`
- `GET /api/storefront/:slug/products/:id/substitutes`
- `POST /api/storefront/:slug/orders`
- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `/api/admin/*`, proxy autenticado para os endpoints administrativos equivalentes

O WhatsApp só é aberto após o backend confirmar o pedido e devolver uma URL oficial válida.

## Validação executada

Em 06/10/2026, uma sessão pública de homologação foi criada e as consultas de loja, categorias, produtos e formas de pagamento responderam com sucesso. Nenhum pedido real foi criado durante a validação.

## Lacunas do contrato

- Não há endpoint público documentado para cotar frete/CEP antes da criação; a validação autoritativa ocorre no backend ao enviar o pedido.
- O OpenAPI não define refresh token, idempotency key nem schema comum de erro.
- A resposta de `/loja` aparece como objeto genérico, embora a API retorne `{ empresa, abertaAgora }`.
- Antes de produção, confirmar política de CSRF, renovação de sessão e limites/rate limiting.
