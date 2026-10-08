export default defineNuxtPlugin(() => {
  const loading = useAppLoading()
  const baseFetch = globalThis.$fetch
  const activeRequests = new WeakSet<object>()

  function finish(options: object) {
    if (!activeRequests.has(options)) return
    activeRequests.delete(options)
    loading.end()
  }

  globalThis.$fetch = baseFetch.create({
    onRequest({ options }) {
      activeRequests.add(options)
      loading.begin()
    },
    onResponse({ options }) {
      finish(options)
    },
    onRequestError({ options }) {
      finish(options)
    },
    onResponseError({ options }) {
      finish(options)
    },
  })
})
