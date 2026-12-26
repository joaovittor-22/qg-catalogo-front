import { describe, expect, it } from 'vitest'
import { DETECTED, STATE_OPTIONS, STATES } from '../../app/features/storefront/states'
import { UFS } from '../../app/features/signup/utils'

describe('estado da pessoa na loja pública', () => {
  it('tem os 27, em ordem alfabética, depois de "pela internet"', () => {
    expect(Object.keys(STATES).sort()).toEqual([...UFS].sort())
    expect(STATE_OPTIONS[0]?.value).toBe(DETECTED)
    expect(STATE_OPTIONS.slice(1, 4).map((option) => option.label)).toEqual([
      'Acre',
      'Alagoas',
      'Amapá',
    ])
  })
})
