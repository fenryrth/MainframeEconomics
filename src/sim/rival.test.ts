import { expect, test } from 'vitest'
import { advanceDay, book, type Order } from './freight'
import { newWorld } from './world'

const west: Order = { actor: 'households', company: 'west', truckId: 'west-01', offerId: 'offer-odense' }
const nord: Order = { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: 'offer-odense' }

test('West pays the same wages and cannot take Nord’s truck', () => {
  const w = newWorld('campaign')
  expect(() => book(w, { ...west, truckId: nord.truckId })).toThrow()
  expect(() => book(w, { ...west, actor: 'player' })).toThrow()
  book(w, west)
  expect(w.cash.west).toBe(188000)
  expect(() => book(w, nord)).toThrow('WEST FREIGHT')
  advanceDay(w)
  advanceDay(w)
  expect(w.cash.west).toBe(223000)
  expect(w.cash.nord).toBe(200000)
})
