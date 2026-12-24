import { expect, test } from 'vitest'
import { newWorld } from './world'
import { advanceDay, book } from './freight'
import { millAccounts, validateShares } from './ownership'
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
