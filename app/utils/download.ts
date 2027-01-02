/** Entrega um texto como arquivo para a pessoa guardar. */
export function downloadText(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // O navegador lê o endereço depois do clique.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
