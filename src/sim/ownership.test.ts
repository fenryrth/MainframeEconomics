import { expect, test } from 'vitest'
import { newWorld } from './world'
import { advanceDay, book } from './freight'
import { investorPrice, security, millAccounts, validateShares } from './ownership'
import { restore, save } from './save'

test('both registers reconcile at opening and after reload', () => {
  const w = newWorld('campaign')
  validateShares(restore(save(w)))
  for (const holders of [{ households: -1, player: 101 }, { unknown: 100 }, { households: 99 }]) {
    Object.assign(w.market!.books.odense, { holders })
    expect(() => restore(save(w))).toThrow()
  }
})

test('inventory remains an asset until the related sale', () => {
  const w = newWorld('campaign')
  const deliver = () => {
    const offerId = w.offers.find(o => o.status === 'open' && o.mill === 'odense')!.id
    book(w, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId })
    advanceDay(w)
    advanceDay(w)
  }
  deliver()
  expect(millAccounts(w, 'odense')).toEqual({ revenue: 65000, expenses: 40000, inventory: 20000, profit: 25000 })
  deliver()
  expect(millAccounts(w, 'odense')).toMatchObject({ revenue: 130000, expenses: 100000, profit: 30000 })
})

test('weaker earnings and higher debt lower bids, orders are not prices', () => {
  const w = newWorld('campaign')
  expect(security(w, 'odense')).toMatchObject({ price: 1200, last: undefined, pe: undefined })
  expect(investorPrice(-10000, 400000, 0)).toBeLessThan(1200)
  expect(investorPrice(0, 400000, 100000)).toBeLessThan(1200)
  expect(investorPrice(0, 300000, 0)).toBeLessThan(1200)
})

import { controls, setLimit, maximum } from './ownership'
import { acceptListing } from './exchange'

test('each trade immediately updates control, including stale dialogs', () => {
  const w = newWorld('campaign')
  expect(controls({ issued: 100, holders: { player: 51 } }, 'player')).toBe(true)
  expect(controls({ issued: 100, holders: { player: 50 } }, 'player')).toBe(false)
  const change = () => setLimit(w, 'player', 'odense', 29000)
  for (let i=0; i<6; i++) {
    if (i) advanceDay(w)
    const ask = w.market!.orders.find(o => o.mill === 'odense' && o.side === 'ask')!
    expect(change).toThrow()
    acceptListing(w, 'player', ask.id)
  }
  change()
  const bid = w.market!.orders.find(o => o.mill === 'odense' && o.side === 'bid')!
  acceptListing(w, 'player', bid.id)
  expect(change).toThrow()
  expect(w.market!.books.odense.holders.player).toBe(50)
  expect(maximum(w, 'odense')).toBe(29000)
  expect(maximum(w, 'aalborg')).toBe(40000)
  expect(w.nordShares.player).toBe(100)
  expect(restore(save(w))).toEqual(w)
})
