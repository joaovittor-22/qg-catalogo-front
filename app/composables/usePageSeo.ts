interface PageSeo {
  title: string
  description: string
  /** Endereço oficial da página, sem filtro nem busca. */
  path: string
  /** Imagem de quando o link é compartilhado; sem ela, a da plataforma. */
  image?: string
  /** Fora dos buscadores: o dono da página não autorizou. */
  hidden?: boolean
  /** Dados estruturados (schema.org). */
  data?: object[]
}

/** O endereço do site: o configurado, ou o que a pessoa abriu. */
export function useSiteUrl() {
  const configured = useRuntimeConfig().public.siteUrl
  return (configured || useRequestURL().origin).replace(/\/+$/, '')
}

/**
 * Link da loja para divulgar: o domínio público, mesmo de quem abriu por outro endereço. É aqui que
 * entra o domínio próprio, quando o plano incluir e o lojista preferir.
 */
export function useStoreUrl(slug: () => string) {
  const site = useSiteUrl()
  return computed(() => `${site}/${slug()}`)
}

/** Título, descrição, endereço oficial e o cartão do link compartilhado. */
export function usePageSeo(page: () => PageSeo) {
  const site = useSiteUrl()
  const url = () => site + page().path
  const ownImage = () => page().image
  useSeoMeta({
    title: () => page().title,
    description: () => page().description,
    robots: () => (page().hidden ? 'noindex' : undefined),
    ogType: 'website',
    ogSiteName: BRAND,
    ogLocale: 'pt_BR',
    ogTitle: () => page().title,
    ogDescription: () => page().description,
    ogUrl: url,
    ogImage: () => ownImage() ?? `${site}/compartilhar.jpg?v=2`,
    twitterCard: () => (ownImage() ? 'summary' : 'summary_large_image'),
  })
  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: () =>
      (page().data ?? []).map((item) => ({
        type: 'application/ld+json',
        // Nome de loja é texto de terceiros: sem "<", ele não fecha a etiqueta.
        innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...item }).replace(
          /</g,
          '\\u003c',
        ),
      })),
  })
}
