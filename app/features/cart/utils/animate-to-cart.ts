export function animateToCart(source: HTMLElement | null): void {
  if (
    !source ||
    !import.meta.client ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return

  const preview = source.cloneNode(true) as HTMLElement
  const rect = source.getBoundingClientRect()
  Object.assign(preview.style, {
    position: 'fixed',
    zIndex: '70',
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    margin: '0',
    pointerEvents: 'none',
    overflow: 'hidden',
    borderRadius: '1rem',
    boxShadow: '0 16px 36px rgb(21 92 59 / .25)',
  })
  preview.setAttribute('aria-hidden', 'true')
  document.body.appendChild(preview)

  const targetX = window.innerWidth / 2 - rect.left - rect.width / 2
  const targetY = window.innerHeight - 62 - rect.top - rect.height / 2
  const animation = preview.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 0.92 },
      { transform: 'translate(0, -12px) scale(.82) rotate(-3deg)', opacity: 1, offset: 0.28 },
      { transform: `translate(${targetX}px, ${targetY}px) scale(.12) rotate(7deg)`, opacity: 0.15 },
    ],
    { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' },
  )
  animation.finished.finally(() => preview.remove())
}
