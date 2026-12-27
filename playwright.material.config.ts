import { defineConfig, devices } from '@playwright/test'

/**
 * Imagens e vídeo da página de vendas, feitos com o app de verdade e lojas de demonstração.
 *
 *   bash scripts/e2e.sh --so-subir                  (em um terminal)
 *   source test-results/ambiente.env                (em outro)
 *   FOTOS_DIR=... pnpm exec playwright test -c playwright.material.config.ts
 */
export default defineConfig({
  testDir: './tests/material',
  // O padrão apagaria o ambiente.env.
  outputDir: './test-results/material',
  workers: 1,
  timeout: 120_000,
  reporter: 'list',
  use: {
    actionTimeout: 8_000,
    ...devices['Desktop Chrome'],
    baseURL: process.env.E2E_BASE_URL,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    viewport: { width: 390, height: 760 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    // As fotos vêm da API local, em http: fora do que a página publicada aceita.
    bypassCSP: true,
    contextOptions: { reducedMotion: 'reduce' },
  },
})
