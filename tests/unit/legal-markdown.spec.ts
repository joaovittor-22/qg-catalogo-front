import { describe, expect, it } from 'vitest'
import { listPlaceholders, parseInline, parseLegalText } from '../../app/features/legal/markdown'

describe('texto legal', () => {
  it('lê títulos, parágrafos e listas', () => {
    const blocks = parseLegalText(
      [
        '## 1. Quem somos',
        'O Pediu Mercado trata',
        'dados pessoais.',
        '',
        '- primeiro',
        '- segundo',
        '',
        '1. um',
        '2. dois',
      ].join('\n'),
    )
    expect(blocks.map((b) => b.type)).toEqual(['h2', 'p', 'ul', 'ol'])
    const paragraph = blocks[1]
    expect(paragraph && 'inline' in paragraph && paragraph.inline[0]?.text).toBe(
      'O Pediu Mercado trata dados pessoais.',
    )
    const list = blocks[2]
    expect(list && 'items' in list && list.items).toHaveLength(2)
  })

  it('reconhece negrito e campos a preencher, inclusive um dentro do outro', () => {
    expect(parseInline('Veja **isto** e [PREENCHER: o e-mail].')).toEqual([
      { text: 'Veja ' },
      { text: 'isto', bold: true },
      { text: ' e ' },
      { text: '[PREENCHER: o e-mail]', placeholder: true },
      { text: '.' },
    ])
    expect(parseInline('**fale com [PREENCHER: o DPO]**')).toEqual([
      { text: 'fale com ', bold: true },
      { text: '[PREENCHER: o DPO]', placeholder: true, bold: true },
    ])
  })

  it('não interpreta HTML: o texto fica como texto', () => {
    const blocks = parseLegalText('<script>alert(1)</script>')
    expect(blocks).toEqual([{ type: 'p', inline: [{ text: '<script>alert(1)</script>' }] }])
  })

  it('lista cada campo a preencher uma vez só', () => {
    const text = 'a [PREENCHER: x] b [PREENCHER: y] c [PREENCHER: x]'
    expect(listPlaceholders(text)).toEqual(['[PREENCHER: x]', '[PREENCHER: y]'])
    expect(listPlaceholders('tudo preenchido')).toEqual([])
  })
})
