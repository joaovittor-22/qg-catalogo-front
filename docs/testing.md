# Testes

Vitest e Vue Test Utils cobrem lógica pura, normalização de erro e comportamento essencial de primitives. Use `pnpm test` no desenvolvimento e `pnpm test:run` no CI. O E2E com Playwright sobe banco, API e web próprios: `bash scripts/e2e.sh [arquivo]`.

## Imagens e vídeo da página de vendas

As telas em `public/para` e o vídeo em `public/video` saem do app de verdade, com lojas de demonstração:

1. `bash scripts/e2e.sh --so-subir` deixa o ambiente no ar e escreve `test-results/ambiente.env`.
2. `source test-results/ambiente.env` e `pnpm exec playwright test -c playwright.material.config.ts` tiram os prints e gravam as cenas (`FOTOS_DIR`, `PRINTS_DIR`, `CENAS_DIR`).
3. `node scripts/video-de-venda/montar.mjs` junta cenas, narração (`VOZ_DIR`) e legenda.

O painel "Sua marca", com o campo de domínio, existe só no vídeo: o domínio próprio é configurado à mão na contratação.
