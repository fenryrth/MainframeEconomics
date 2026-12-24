import { expect, test } from 'vitest'
import { configure, dispatch } from './dispatch'
import { advanceDay } from './freight'
import { restore, save } from './save'
import { newWorld } from './world'

test('auto is opt-in and acts only at daily steps above its threshold', () => {
  const w = newWorld()
  configure(w, 'player', 'truck-01', 11000)
  expect(w.trips).toHaveLength(0)
  advanceDay(w)
  expect(w.trips).toMatchObject([{ offerId: 'offer-odense' }])
  advanceDay(w)
  advanceDay(w)
  expect(dispatch(w, 'truck-01').reason).toBe('BELOW MINIMUM')
  expect(restore(save(w))).toEqual(w)
  w.nordShares.player = 50
  expect(dispatch(w, 'truck-01').reason).toBe('NO CONTROL')
  expect(() => configure(w, 'player', 'truck-01', 0)).toThrow()
})

test('no automated wage when funding is insufficient', () => {
  const w = newWorld()
  configure(w, 'player', 'truck-01', 0)
  w.cash.nord = 100
  advanceDay(w)
  expect(dispatch(w, 'truck-01').reason).toBe('WAGE NOT COVERED')
  expect(w.trips).toHaveLength(0)
})
