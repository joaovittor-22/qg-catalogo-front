/**
 * O texto dos termos e da política é escrito num Markdown mínimo (títulos `##`, listas, negrito)
 * e desenhado por componentes Vue, nunca com `v-html`: o texto vem de um formulário.
 */
export type Inline = { text: string; bold?: boolean; placeholder?: boolean }
export type Block =
  { type: 'h2' | 'h3' | 'p'; inline: Inline[] } | { type: 'ul' | 'ol'; items: Inline[][] }

/** Trecho que a empresa ainda precisa preencher: `[PREENCHER: e-mail do encarregado]`. */
const PLACEHOLDER = /\[PREENCHER:[^\]]*\]/g

export function listPlaceholders(text: string): string[] {
  return [...new Set(text.match(PLACEHOLDER) ?? [])]
}

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = []
  const token = /\*\*(.+?)\*\*|\[PREENCHER:[^\]]*\]/g
  let last = 0
  for (const match of text.matchAll(token)) {
    const start = match.index ?? 0
    if (start > last) parts.push({ text: text.slice(last, start) })
    if (match[1] !== undefined) {
      // O negrito pode conter um campo a preencher.
      for (const inner of parseInline(match[1])) parts.push({ ...inner, bold: true })
    } else parts.push({ text: match[0], placeholder: true })
    last = start + match[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last) })
  return parts
}

export function parseLegalText(text: string): Block[] {
  const blocks: Block[] = []
  let paragraph: string[] = []
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', inline: parseInline(paragraph.join(' ')) })
    paragraph = []
  }
  for (const raw of text.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim()
    const heading = /^(##|###)\s+(.*)$/.exec(line)
    const bullet = /^[-*]\s+(.*)$/.exec(line)
    const numbered = /^\d+\.\s+(.*)$/.exec(line)
    if (!line) flush()
    else if (heading) {
      flush()
      blocks.push({
        type: heading[1] === '##' ? 'h2' : 'h3',
        inline: parseInline(heading[2] ?? ''),
      })
    } else if (bullet || numbered) {
      flush()
      const type = bullet ? 'ul' : 'ol'
      const item = parseInline((bullet ?? numbered)![1] ?? '')
      const previous = blocks[blocks.length - 1]
      if (previous && previous.type === type) previous.items.push(item)
      else blocks.push({ type, items: [item] })
    } else paragraph.push(line)
  }
  flush()
  return blocks
}
