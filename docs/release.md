# Release

## Preparação

1. Use Node.js 22 e pnpm fixado no `package.json`.
2. Configure `NUXT_API_BASE`, `NUXT_STOREFRONT_ALIAS` e `NUXT_STOREFRONT_TENANT` no ambiente.
3. Execute `pnpm install --frozen-lockfile`.
4. Execute `pnpm lint`, `pnpm typecheck`, `pnpm test:run` e `pnpm build`.

## Deploy

- Publique a saída Nuxt/Nitro em um runtime Node compatível.
- Não exponha `NUXT_API_BASE` como variável pública.
- Configure HTTPS, health check HTTP e os secrets na plataforma, nunca no repositório.

## Smoke tests

- A home e uma loja válida abrem sem erro de hidratação.
- Catálogo e imagem/placeholder renderizam; busca e categorias respondem.
- Carrinho persiste somente para a loja atual e checkout abre.
- Login funciona; `/admin` exige sessão e uma consulta administrativa responde.
- Criação de pedido deve ser validada apenas em ambiente seguro para transações.

## Pós-deploy e rollback

- Verifique erros 4xx/5xx, latência do BFF e carregamento no mobile.
- Em regressão, restaure o artefato frontend anterior e as variáveis daquela versão.
- Mudanças de banco/API são responsabilidade do backend; confirme compatibilidade antes de promover.
