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

import { restore, save } from './save'

test('West waits three days, wins once and repeats identically after restore', () => {
  const w = newWorld('campaign')
  expect(w.offers[0].deadline).toBe('1950-01-04')
  advanceDay(w)
  advanceDay(w)
  expect(w.trips).toHaveLength(0)
  const other = restore(save(w))
  for (const world of [w, other]) advanceDay(world)
  expect(w).toEqual(other)
  expect(w.trips).toMatchObject([west])
  expect(() => book(w, nord)).toThrow('WEST FREIGHT')
  expect(restore(save(w))).toEqual(w)
})
