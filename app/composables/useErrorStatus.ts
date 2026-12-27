/**
 * No servidor, a página que não carregou responde com o erro, e não 200: o que não existe é 404
 * (o buscador esquece), e falha passageira é 503 (ele volta depois).
 */
export function useErrorStatus(error: Ref<{ statusCode?: number } | null | undefined>) {
  const event = useRequestEvent()
  if (!event || !error.value) return
  setResponseStatus(event, error.value.statusCode === 404 ? 404 : 503)
}
