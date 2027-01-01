import { MOVED_STORES } from '~~/shared/moved-stores'

/** Antes de a tela abrir, leva os dados do aparelho para o endereço atual da loja que mudou. */
export default defineNuxtPlugin(async () => {
  for (const [from, to] of MOVED_STORES) {
    try {
      const moved = [localStorage, sessionStorage].map((storage) =>
        moveStoreData(storage, from, to),
      )
      // Os últimos pedidos ficam num cookie preso ao endereço antigo: só ele consegue passá-los.
      if (moved.includes(true)) await $fetch(`/api/storefront/${from}/orders`)
    } catch {
      // Navegador sem armazenamento ou sem rede: a loja abre do mesmo jeito.
    }
  }
})
