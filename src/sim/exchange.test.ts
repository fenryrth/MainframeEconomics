import { restore, save } from './save'
import { advanceDay } from './freight'
import { expect, test } from 'vitest'
import { acceptListing, freeShares, post, updateExchange } from './exchange'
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

test('buy and sell ten shares at 12 DKK without touching the issuer', () => {
  const w = newWorld('campaign')
  const ask = w.market!.orders[0]
  expect(w.market!.trades).toHaveLength(0)
  acceptListing(w, 'player', ask.id)
  expect(w.cash).toMatchObject({ player: 488000, households: 512000, odense: 400000 })
  expect(w.market!.books.odense.holders.player).toBe(10)
  expect(() => acceptListing(w, 'player', ask.id)).toThrow()
  advanceDay(w)
  const bid = w.market!.orders.find(o => o.side === 'bid')!
  const before = w.cash.households
  acceptListing(w, 'player', bid.id)
  expect(w.cash).toMatchObject({ player: 500000, households: before - 12000, odense: 400000 })
  expect(w.market!.books.odense.holders.player).toBe(0)
  expect(w.market!.trades).toHaveLength(2)
  expect(restore(save(w))).toEqual(w)
})

test('expired and unfunded trades fail without releasing other locks', () => {
  const w = newWorld('campaign')
  const ask = w.market!.orders[0]
  w.cash.player = 0
  let before = save(w)
  expect(() => acceptListing(w, 'player', ask.id)).toThrow()
  expect(save(w)).toBe(before)
  w.day = ask.expires
  w.cash.player = 500000
  before = save(w)
  expect(() => acceptListing(w, 'player', ask.id)).toThrow()
  expect(save(w)).toBe(before)
})
