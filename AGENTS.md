# Regras do projeto

## Arquitetura

- Nuxt 4, Vue 3, Composition API, `script setup` e TypeScript strict.
- Organize por feature. Pages orquestram, componentes renderizam e composables encapsulam comportamento reutilizável.
- Use Pinia apenas para estado cliente realmente compartilhado entre rotas. Server state fica em `useFetch`, `useAsyncData` ou `$fetch`.
- Centralize acesso HTTP em `shared/api`; componentes de apresentação não fazem fetch.
- A API é autoridade para tenant, papéis, preços, totais e regras críticas.
- Prefira o Design System existente; não abstraia um único uso e não use `any`.
- Nunca edite manualmente `shared/api/generated`.

## UI e qualidade

- Mobile-first, tokens visuais, WCAG AA e alvos de toque de no mínimo 44px.
- Trate loading, erro, vazio e disabled. Use CSS para transições triviais e respeite `prefers-reduced-motion`.
- Evite estado global, watchers, hidratação e dependências desnecessárias. Otimize imagens e carregue código não crítico sob demanda.
- O browser não é confiável: não exponha secrets, não use HTML inseguro, normalize erros e nunca contorne autorização da API.
- Antes de concluir: `pnpm lint`, `pnpm typecheck`, `pnpm test:run` e `pnpm build`.
