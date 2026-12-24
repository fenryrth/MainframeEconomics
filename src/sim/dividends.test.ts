import { expect, test } from 'vitest'
import { advanceDay, book } from './freight'
import { newWorld } from './world'
import { declare, dividends } from './dividends'
import { accounts } from './statement'
import { save, restore } from './save'

function delivered() {
  const w = newWorld('campaign')
  book(w, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: 'offer-odense' })
  advanceDay(w)
  advanceDay(w)
  return w
}

test('profit and liquidity limit dividends, no double payment after a save', () => {
  expect(() => declare(newWorld('campaign'), 'player', 'nord', 1)).toThrow()
  const w = delivered()
  expect(() => declare(w, 'player', 'nord', 231)).toThrow()
  declare(w, 'player', 'nord', 100)
  expect(() => declare(w, 'player', 'nord', 100)).toThrow()
  const loaded = restore(save(w))
  advanceDay(loaded)
  expect(loaded.cash.player).toBe(510000)
  expect(accounts(loaded, '1950-01')).toMatchObject({ result: 23000, equity: 463000 })
  const after = restore(save(loaded))
  dividends(after)
  expect(after).toEqual(loaded)
})

test('payment follows current ownership and divides 100 DKK into 60 and 40', () => {
  const w = delivered()
  w.market!.books.odense.holders = { player: 70, households: 30 }
  declare(w, 'player', 'odense', 100)
  w.market!.books.odense.holders = { player: 60, households: 40 }
  advanceDay(w)
  expect(w.ledger.filter(e => e.ref.startsWith('div-')).map(e => e.ore)).toEqual([6000,4000])
})
