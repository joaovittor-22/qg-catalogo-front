import { describe, expect, it } from 'vitest'
import { firstOrigin, readOrigin } from '../../app/features/origin/origin'

const site = 'https://mesa.test'

describe('de onde a pessoa chegou', () => {
  it('lê o que o link do anúncio diz', () => {
    expect(
      readOrigin(`${site}/para/padaria?utm_source=google&utm_medium=cpc&utm_campaign=padarias`, ''),
    ).toEqual({
      fonte: 'google',
      midia: 'cpc',
      campanha: 'padarias',
      referencia: undefined,
      pagina: '/para/padaria',
    })
  })
  it('o código de clique diz que foi anúncio, e não é guardado', () => {
    const origin = readOrigin(`${site}/?gclid=segredo123`, 'https://www.google.com/')
    expect(origin).toMatchObject({ fonte: 'google', midia: 'cpc' })
    expect(JSON.stringify(origin)).not.toContain('segredo123')
    expect(readOrigin(`${site}/?fbclid=x`, '').fonte).toBe('facebook')
    expect(readOrigin(`${site}/?fbclid=x`, 'https://l.instagram.com/').fonte).toBeUndefined()
  })
  it('guarda só o site anterior, sem o endereço da página, e ignora o próprio site', () => {
    expect(readOrigin(`${site}/`, 'https://boranerd.com.br/artigo?nome=ana').referencia).toBe(
      'boranerd.com.br',
    )
    expect(readOrigin(`${site}/cadastro`, `${site}/`).referencia).toBeUndefined()
    expect(readOrigin(`${site}/`, 'isto não é endereço').referencia).toBeUndefined()
  })
  it('vale a primeira origem conhecida, por 30 dias', () => {
    const day = 86_400_000
    const ad = { em: 0, origem: { fonte: 'google' } }
    expect(firstOrigin(ad, { fonte: 'instagram' }, 10 * day)).toBe(ad)
    expect(firstOrigin(ad, { fonte: 'instagram' }, 31 * day).origem.fonte).toBe('instagram')
    const direct = { em: 0, origem: { pagina: '/' } }
    expect(firstOrigin(direct, { fonte: 'instagram' }, day).origem.fonte).toBe('instagram')
    expect(firstOrigin(direct, { pagina: '/cadastro' }, day)).toBe(direct)
  })
})
