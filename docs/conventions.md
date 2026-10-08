# Convenções

- Componentes em PascalCase; composables começam com `use`; funções utilitárias são puras e pequenas.
- Props e respostas externas são tipadas; `any`, `@ts-ignore`, assertions arbitrárias e `v-html` são proibidos.
- Use tokens, primitives existentes e HTML semântico antes de ARIA.
- Dependências exigem benefício concreto, manutenção ativa e compatibilidade com SSR.
- Variáveis públicas usam `NUXT_PUBLIC_*`; secrets nunca entram em runtime config público ou no repositório.
