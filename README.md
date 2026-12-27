# Cardápio Web

Frontend mobile-first de um cardápio virtual SaaS multi-tenant. O projeto oferece a jornada pública de compra, o painel de cada loja e a administração global da plataforma, com estética de mercadinho tradicional: papel creme, verde profundo, amarelo envelhecido e tipografia editorial Fraunces + Nunito Sans.

Os dados comerciais vêm da API configurada no ambiente. O projeto não mantém catálogo, pedidos, preços ou dados de empresa simulados no código.

## Stack

- Nuxt 4, Vue 3 e TypeScript strict
- Tailwind CSS, Reka UI e Lucide
- Motion for Vue
- Pinia, VueUse, vee-validate e Zod
- Tipos gerados a partir de OpenAPI
- Vitest e Vue Test Utils

## Requisitos

- Node.js 22
- pnpm 11.16 ou compatível
- URL da API e um tenant válido

## Rodando localmente

```powershell
pnpm install
Copy-Item .env.example .env
```

Edite `.env`:

```dotenv
NUXT_API_BASE=https://endereco-real-da-api
NUXT_STOREFRONT_ALIAS=loja
NUXT_STOREFRONT_TENANT=slug-real-da-loja
```

`NUXT_API_BASE` é privada no runtime do Nuxt e não é enviada ao navegador. O browser acessa somente o BFF em `/api/*`.

Em produção, defina `NUXT_PUBLIC_SITE_URL` (o endereço oficial do site): ele vai no mapa do site, no
`robots.txt` e nos links compartilhados. Os buscadores só recebem a página inicial, o cadastro, as lojas e a lista inteligente;
produto fica de fora de propósito (`server/utils/indexing.ts`), e tela nova também, até entrar lá.

Em produção, `NUXT_PUBLIC_IMAGES_ORIGIN` (o endereço público da API) liga as fotos menores: os cards pedem
`/imagens/p/…` (320 px) e a tela do produto e os banners `/imagens/m/…`, que o nginx do site entrega. Sem ela, a
página usa as fotos originais. Quem prepara as versões é o `ops/imagens` do back.

Inicie o servidor:

```powershell
pnpm dev
```

Acesse `http://127.0.0.1:3000`.

Rotas úteis:

- `/loja`: cardápio do tenant configurado pelo alias
- `/loja/carrinho`: carrinho
- `/loja/checkout`: finalização
- `/login`: autenticação administrativa
- `/admin`: painel administrativo
- `/admin/produtos`, `/admin/categorias`, `/admin/pedidos`, `/admin/entrega`, `/admin/empresa`
- `/plataforma`: administração global, disponível somente para uma sessão autorizada pela API
- `/animacao-loading`: prévia da animação usada em navegações e requisições

Para usar o slug diretamente, substitua `/loja` por `/<slug-real>`.

## Testes manuais e telas

- [`features_demo.md`](features_demo.md): como entrar com cada perfil (super admin, admin da loja demo, atendente, entregador, cliente) e testar cada feature pela tela.
- [`doc_telas/`](doc_telas/README.md): um print de cada tela e diálogo, do web e do app.

## Integração com a API

- Tipos OpenAPI: `shared/api/generated/schema.ts`
- Proxy público: `server/api/storefront/`
- Sessão administrativa: cookie `HttpOnly`, `SameSite=Lax` e `Secure` fora do desenvolvimento
- Proxy administrativo: `server/api/admin/[...path].ts`
- Proxy da plataforma: `server/api/platform/[...path].ts`

A autorização da área `/plataforma` é confirmada pela própria API. O frontend não mantém uma lista fixa de papéis. Telefone, CEP e valores monetários usam máscaras brasileiras, sem alterar os valores numéricos enviados ao backend.

Para regenerar os tipos:

```powershell
$env:NUXT_PUBLIC_OPENAPI_URL="http://localhost:8080/v3/api-docs"
pnpm api:generate
```

O diretório `shared/api/generated/` nunca deve ser editado manualmente.

## Comandos

```powershell
pnpm dev          # desenvolvimento
pnpm lint         # ESLint
pnpm typecheck    # tipos Nuxt/Vue
pnpm test:run     # testes unitários e de componentes
pnpm test:e2e     # testes no navegador (Playwright)
pnpm build        # build de produção
pnpm preview      # visualizar o build
```

## Estrutura

- `app/components/ui`: primitives sem regras de negócio
- `app/components/common`: composições reutilizáveis
- `app/features`: regras e componentes por domínio
- `app/pages`: orquestração das rotas
- `server/api`: fronteira BFF/Nitro
- `shared/api`: transporte, erros e contrato OpenAPI
- `tests`: testes unitários e de componentes
- `docs`: arquitetura, design system, API, segurança e release

## Qualidade e segurança

- A API é autoridade para tenant, permissões, preços, frete e totais.
- O JWT administrativo não fica em `localStorage` nem é devolvido ao JavaScript.
- URLs de WhatsApp são validadas antes da abertura.
- Conteúdo remoto usa o escaping padrão do Vue; não há `v-html`.
- Animações respeitam `prefers-reduced-motion`.
- Componentes interativos usam HTML semântico, foco visível e alvos de pelo menos 44 px.

Pull requests executam instalação com lockfile, lint, typecheck, testes e build em `.github/workflows/quality.yml`.

Consulte [docs/api.md](docs/api.md), [docs/api-coverage.md](docs/api-coverage.md), [docs/security.md](docs/security.md) e [docs/release.md](docs/release.md) antes de publicar.
