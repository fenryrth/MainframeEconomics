import { expect, test } from 'vitest'
import { purchase } from './fleet'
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
