import { expect, test } from 'vitest'
import { quote } from './offers'
import { newWorld } from './world'

test('quotes are pure and refer to the correct lots and mills', () => {
  const w = newWorld()
  expect(w.offers.map(o => quote(o, w.trucks[0]))).toEqual([
    { net: 23000, perDay: 11500 }, { net: 30000, perDay: 10000 },
  ])
  for (const offer of w.offers) {
    expect(w.lots.find(l => l.id === offer.lotId)?.owner).toBe(offer.mill)
  }
  expect(w).toEqual(newWorld())
})

test.each([{ days: 0 }, { kg: 10001 }, { fee: -1 }])('invalid terms %j', patch => {
  const w = newWorld()
  expect(() => quote({ ...w.offers[0], ...patch }, w.trucks[0])).toThrow()
})
