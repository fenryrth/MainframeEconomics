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

test('owner consumption is opt-in and reconciles to the exact dividend', () => {
  const w = newWorld('campaign')
  w.cash.nord = 490055
  w.day = '1950-01-31'
  configure(w, 'player', 'truck-01', 9000)
  advanceDay(w)
  expect(w.ledger.some(e => e.ref.startsWith('owner-income-'))).toBe(false)
  const other = newWorld('campaign')
  other.cash.nord = 490055
  other.day = '1950-01-31'
  configure(other, 'player', 'truck-01', 9000, true)
  advanceDay(other)
  expect(other.ledger.slice(0,2)).toMatchObject([
    { from: 'nord', to: 'player', ore: 40000 },
    { from: 'player', to: 'households', ore: 40000 },
  ])
  expect(other.cash.player).toBe(500000)
})
