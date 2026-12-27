import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { findSegment, SEGMENTS, segmentCover } from '../../app/features/segments/segments'

const inPublic = (path: string) => existsSync(join(import.meta.dirname, '../../public', path))

describe('tipos de loja', () => {
  it('cada um tem três casos de uso, com print que existe e texto para quem não vê', () => {
    for (const segment of SEGMENTS) {
      expect(inPublic(segmentCover(segment)), segment.slug).toBe(true)
      expect(segment.cases, segment.slug).toHaveLength(3)
      for (const item of segment.cases) {
        expect(inPublic(`/para/${item.image}.webp`), item.image).toBe(true)
        expect(item.alt.length, item.image).toBeGreaterThan(15)
      }
    }
  })
  it('só acha o que existe', () => {
    expect(findSegment('padaria')?.name).toBe('Padaria')
    for (const slug of ['', 'Padaria', '../admin', ['padaria'], undefined])
      expect(findSegment(slug)).toBeUndefined()
  })
})
