const SHOW_DELAY_MS = 120
const MIN_VISIBLE_MS = 420

export function useAppLoading() {
  const pendingCount = useState('app-loading-count', () => 0)
  const visible = useState('app-loading-visible', () => false)
  const shownAt = useState('app-loading-shown-at', () => 0)
  let showTimer: ReturnType<typeof setTimeout> | undefined
  let hideTimer: ReturnType<typeof setTimeout> | undefined

  function begin() {
    pendingCount.value += 1
    if (!import.meta.client || visible.value || showTimer) return
    clearTimeout(hideTimer)
    showTimer = setTimeout(() => {
      showTimer = undefined
      if (!pendingCount.value) return
      shownAt.value = Date.now()
      visible.value = true
    }, SHOW_DELAY_MS)
  }

  function end() {
    pendingCount.value = Math.max(0, pendingCount.value - 1)
    if (pendingCount.value || !import.meta.client) return
    clearTimeout(showTimer)
    showTimer = undefined
    const remaining = Math.max(0, MIN_VISIBLE_MS - (Date.now() - shownAt.value))
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => {
      hideTimer = undefined
      if (!pendingCount.value) visible.value = false
    }, remaining)
  }

  return { visible: readonly(visible), begin, end }
}
