import { describe, expect, it } from 'vitest'
import { pickFeatured } from '@/features/catalogue/featured'

const film = (id, availability = 'AVAILABLE') => ({ id, availability })
const home = {
  continueWatching: [{ media: film('a'), progress: { state: 'STARTED', positionSeconds: 30 } }],
  recentlyAdded: [film('a'), film('b'), film('gone', 'UNAVAILABLE')],
  categories: [{ genre: 'Animation', items: [film('b'), film('c')] }],
}

/** Tous les films que le tirage peut donner, en balayant [0, 1[. */
const reachable = (source) => Array.from({ length: 30 }, (_, step) => pickFeatured(source, () => step / 30).media.id)

describe('pickFeatured', () => {
  it('tire parmi les films disponibles, chacun avec la même chance même présent dans plusieurs rangées', () => {
    const draws = reachable(home)
    expect([...new Set(draws)].sort()).toEqual(['a', 'b', 'c'])
    for (const id of ['a', 'b', 'c']) expect(draws.filter((drawn) => drawn === id)).toHaveLength(10)
  })

  it('joint la progression du film en cours, et seulement la sienne', () => {
    expect(pickFeatured(home, () => 0).progress).toEqual(home.continueWatching[0].progress)
    expect(pickFeatured(home, () => 0.99).progress).toBeUndefined()
  })

  it('ne propose rien sans film disponible', () => {
    expect(pickFeatured({ continueWatching: [], recentlyAdded: [film('x', 'DOWNLOADING')], categories: [] })).toBeNull()
  })
})
