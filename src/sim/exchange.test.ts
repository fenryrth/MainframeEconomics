import { expect, test } from 'vitest'
import { freeShares, post, updateExchange } from './exchange'
import { available } from './ledger'
import { newWorld } from './world'

test('a sell listing encumbers real shares and cannot double reserve', () => {
  const w = newWorld('campaign')
  const ask = w.market!.orders[0]
  expect(freeShares(w, 'odense', 'households')).toBe(50)
  expect(() => post(w, { ...ask, id: 'extra', count: 51 })).toThrow()
  expect(w.market!.orders).toHaveLength(2)
})

test('expiry releases only that order and never changes cash', () => {
  const w = newWorld('campaign')
  const bid = { ...w.market!.orders[0], side: 'bid' as const, id: 'bid', expires: '1950-01-03' }
  post(w, bid)
  post(w, { ...bid, id: 'later', expires: '1950-01-04' })
  expect(available(w, 'households')).toBe(476000)
  expect(() => post(w, { ...bid, id: 'over', count: 400 })).toThrow()
  w.day = bid.expires
  updateExchange(w)
  expect(available(w, 'households')).toBe(488000)
  expect(w.cash.households).toBe(500000)
})
