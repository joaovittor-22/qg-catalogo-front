/**
 * Destino depois do login, vindo do endereço da página: só caminho deste site. O navegador lê
 * `//site` e `/\site` como outro site.
 */
export function safeRedirect(value: unknown, fallback = '/admin'): string {
  return typeof value === 'string' && /^\/(?![/\\])[^\\\p{Cc}]*$/u.test(value) ? value : fallback
}
