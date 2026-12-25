import type { Ref } from 'vue'

/**
 * O "voltar" (botão do celular, gesto ou navegador) fecha o painel aberto em vez de sair da página.
 * Abrir põe um passo no histórico; fechar de outro jeito tira esse passo, para não sobrar um
 * "voltar" que não faz nada.
 */
export function useBackToClose(open: Ref<boolean>) {
  const router = useRouter()
  let step = ''
  const onTop = () => step !== '' && window.history.state?.panel === step

  watch(open, (isOpen) => {
    if (isOpen && !step) {
      step = `${Date.now()}-${Math.random()}`
      window.history.pushState({ ...window.history.state, panel: step }, '')
    } else if (!isOpen && step) {
      const pending = onTop()
      step = ''
      if (pending) window.history.back()
    }
  })
  useEventListener('popstate', () => {
    if (!step || onTop()) return
    step = ''
    open.value = false
  })
  onMounted(() => {
    // Link dentro do painel: a página nova ocupa o lugar do passo dele.
    const stop = router.beforeEach((to, from) => {
      if (!onTop() || to.fullPath === from.fullPath) return
      step = ''
      return { ...to, replace: true }
    })
    onBeforeUnmount(stop)
  })
}
