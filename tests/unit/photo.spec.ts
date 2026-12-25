import { describe, expect, it } from 'vitest'
import { photoVariant } from '../../app/utils/photo'

const API = 'https://api.exemplo.com.br'

describe('photoVariant', () => {
  it('usa a versão menor, pelo próprio site, das fotos guardadas na API', () => {
    expect(photoVariant(`${API}/imagens/cafe.webp`, 'p', API)).toBe('/imagens/p/cafe.webp.webp')
    expect(photoVariant('/imagens/loja_a/banner-1.jpg', 'm', API)).toBe(
      '/imagens/m/loja_a/banner-1.jpg.webp',
    )
  })

  it('não mexe em foto de outro endereço, em prévia de envio nem no que já é menor', () => {
    for (const url of [
      'https://outro.com/imagens/cafe.webp',
      `${API}.outro.com/imagens/cafe.webp`,
      '//outro.com/imagens/cafe.webp',
      'blob:https://site/123',
      'data:image/png;base64,AAAA',
      '/imagens/p/cafe.webp.webp',
      '/imagens/desenho.svg',
      '',
    ]) {
      expect(photoVariant(url, 'p', API)).toBe(url)
    }
    expect(photoVariant(undefined, 'p', API)).toBeUndefined()
  })

  it('sem a origem configurada, vale a original', () => {
    expect(photoVariant('/imagens/cafe.webp', 'p', '')).toBe('/imagens/cafe.webp')
  })
})
