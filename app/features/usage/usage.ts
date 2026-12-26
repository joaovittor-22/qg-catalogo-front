import type { components } from '../../../shared/api/generated/schema'

type Usage = components['schemas']['UsoRequest']

/**
 * Avisa o servidor do que a pessoa fez na loja, para os totais do dia. Vai em segundo plano e
 * continua mesmo se a página trocar; se falhar, ninguém percebe.
 */
export function reportUsage(slug: string, usage: Usage) {
  if (!import.meta.client || !slug) return
  void fetch(`/api/storefront/${encodeURIComponent(slug)}/uso`, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(usage),
  }).catch(() => undefined)
}

/** Páginas que se abrem por um link do pedido: são do atendente ou de quem já comprou. */
export function isShopping(path: string): boolean {
  return !/^\/[^/]+\/(pedido|conferencia)\//.test(path)
}

/** Uma visita por aba: recarregar a página ou voltar a ela não conta de novo. */
export function useVisitCount() {
  const route = useRoute()
  onMounted(() =>
    watch(
      () => route.path,
      (path) => {
        const slug = route.params.storeSlug
        if (typeof slug !== 'string' || !isShopping(path)) return
        const key = `mesa:visita:${slug}`
        try {
          if (sessionStorage.getItem(key)) return
          sessionStorage.setItem(key, '1')
        } catch {
          // Sem armazenamento (aba restrita), conta a cada página aberta.
        }
        reportUsage(slug, { evento: 'VISITA' })
      },
      { immediate: true },
    ),
  )
}
