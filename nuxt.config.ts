import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: {
    enabled: process.env.NODE_ENV !== 'production' && process.env.NUXT_DEVTOOLS !== 'false',
  },
  modules: ['@nuxt/eslint', '@pinia/nuxt', '@vueuse/nuxt'],
  components: [
    { path: '~/components/ui', prefix: 'Ui', pathPrefix: false },
    { path: '~/components/common', pathPrefix: false },
  ],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    apiBase: process.env.NUXT_API_BASE ?? '',
    storefrontAlias: process.env.NUXT_STOREFRONT_ALIAS ?? '',
    storefrontTenant: process.env.NUXT_STOREFRONT_TENANT ?? '',
    public: {
      // Endereço público da API, onde ficam as fotos: liga as versões menores (/imagens/p e /imagens/m,
      // que o nginx do site entrega). Vazio, a página usa as originais.
      imagesOrigin: process.env.NUXT_PUBLIC_IMAGES_ORIGIN ?? '',
      // Mapa do rastreio: tiles vetoriais no esquema OpenMapTiles. O padrão é o
      // OpenFreeMap (gratuito, sem chave); aponte para o seu servidor para self-host.
      mapTilesUrl: process.env.NUXT_PUBLIC_MAP_TILES_URL ?? 'https://tiles.openfreemap.org/planet',
      mapGlyphsUrl:
        process.env.NUXT_PUBLIC_MAP_GLYPHS_URL ??
        'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
  nitro: {
    // O @lucide/vue usa inject() entre os componentes de icone, e com duas
    // copias do pacote no SSR o inject nao acha o provide. Empacotamos ele
    // junto, mas mantemos o vue externo: inline sem essa ressalva arrasta
    // uma segunda instancia do Vue e quebra o render.
    externals: { inline: ['@lucide/vue'], external: ['vue'] },
  },
  app: {
    // Sem transição entre páginas: com 'out-in', voltar antes de a página nova carregar
    // deixava a tela presa no carregamento.
    pageTransition: false,
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Nunito+Sans:wght@400;500;600;700;800&display=swap',
        },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#123c2b' },
      ],
    },
  },
  routeRules: {
    '/**': {
      headers: {
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'DENY',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'permissions-policy': 'camera=(), microphone=(), geolocation=()',
        'strict-transport-security': 'max-age=31536000',
        'cross-origin-opener-policy': 'same-origin',
      },
    },
  },
})
