import { expect, test } from 'vitest'
import { declare } from './dividends'
import { acceptListing } from './exchange'
import { advanceDay } from './freight'
import { restore, save } from './save'
import { wealth } from './wealth'
import { newWorld } from './world'

test('private wealth counts company cash once, dividends follow the payment date register', () => {
  const w = newWorld('campaign')
  expect(wealth(w).total).toBe(950000)
  for (let i=0; i<6; i++) {
    if (i) advanceDay(w)
    const ask = w.market!.orders.find(o => o.mill === 'odense' && o.side === 'ask')!
    acceptListing(w, 'player', ask.id)
  }
  declare(w, 'player', 'odense', 100)
  const loaded = restore(save(w))
  const bid = loaded.market!.orders.find(o => o.mill === 'odense' && o.side === 'bid')!
  acceptListing(loaded, 'player', bid.id)
  const before = wealth(loaded)
  advanceDay(loaded)
  expect(wealth(loaded).total).toBe(before.total + 5000)
  expect(wealth(loaded).stakes[0]).toMatchObject({ day: '1950-01-06', value: 50 * bid.price })
  expect(restore(save(loaded))).toEqual(loaded)
})
