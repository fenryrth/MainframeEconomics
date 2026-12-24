import { expect, test } from 'vitest'
import { advanceDay, book } from './freight'
import { bid } from './market'
import { restore, save } from './save'
import { newWorld } from './world'

test('bids rise with shortage, limited by funds, target and maximum', () => {
  expect(bid('odense', 0, 100000)).toBe(35000)
  expect(bid('odense', 10000, 100000)).toBe(30000)
  expect(bid('odense', 0, 26000)).toBe(26000)
  expect(bid('odense', 0, 24999)).toBeUndefined()
  expect(bid('odense', 20000, 100000)).toBeUndefined()
})

test('deliver two successive loads, never order a second in transit', () => {
  const w = newWorld('campaign')
  for (let i = 0; i < 2; i++) {
    const offer = w.offers.find(o => o.mill === 'odense' && o.status === 'open')!
    expect(w.lots.find(l => l.id === offer.lotId)?.owner).toBe('odense')
    book(w, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: offer.id })
    advanceDay(w)
    expect(w.offers.filter(o => o.mill === 'odense' && o.status !== 'delivered')).toHaveLength(1)
    advanceDay(w)
    expect(restore(save(w))).toEqual(w)
  }
  expect(w.cash.nord).toBe(246000)
  expect(w.receipts).toHaveLength(2)
})
