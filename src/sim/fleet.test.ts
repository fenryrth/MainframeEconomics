import { accounts } from './statement'
import { expect, test } from 'vitest'
import { purchase, sell } from './fleet'
import { advanceDay, book } from './freight'
import { borrow } from './loan'
import { restore, save } from './save'
import { newWorld } from './world'

test('buy an existing truck and deliver both routes in parallel', () => {
  const w = newWorld('campaign')
  const buy = () => purchase(w, 'player', 'nord', 'truck-02')
  const ids = w.trucks.map(t => t.id)
  expect(buy).toThrow('Insufficient funds')
  borrow(w, 'player', 'nord')
  expect(() => purchase(w, 'households', 'nord', 'truck-02')).toThrow()
  buy()
  expect(w.cash.dealer).toBe(750000)
  expect(w.cash.nord).toBe(50000)
  expect(buy).toThrow()
  for (const [truckId, offerId] of [['truck-01', 'offer-odense'], ['truck-02', 'offer-aalborg']]) {
    book(w, { actor: 'player', company: 'nord', truckId, offerId })
  }
  expect(w.trips).toHaveLength(2)
  expect(restore(save(w))).toEqual(w)
  for (let i = 0; i < 3; i++) advanceDay(w)
  expect(w.trucks.map(t => t.id)).toEqual(ids)
  expect(w.trucks.filter(t => t.owner === 'nord' && !t.busy)).toHaveLength(2)
  expect(w.cash.nord).toBe(103000)
  expect(restore(save(w))).toEqual(w)
})

test('resale transfers an idle truck to a solvent dealer at a recorded loss', () => {
  const w = newWorld('campaign')
  const offer = () => sell(w, 'player', 'nord', 'truck-01')
  w.cash.dealer = 0
  expect(offer).toThrow()
  expect(w.trucks[0].owner).toBe('nord')
  w.cash.dealer = 500000
  book(w, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: 'offer-odense' })
  expect(offer).toThrow()
  advanceDay(w)
  advanceDay(w)
  offer()
  expect(offer).toThrow()
  expect(w.trucks[0].owner).toBe('dealer')
  expect(w.cash.dealer).toBe(300000)
  expect(accounts(w, '1950-01')).toMatchObject({ disposal: -50000, result: -27000, equity: 423000 })
  expect(restore(save(w))).toEqual(w)
})
