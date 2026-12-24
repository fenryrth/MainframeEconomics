import { expect, test } from 'vitest'
import { newWorld } from './world'
import { available, pay, reserve, settle } from './ledger'

const fee = { from: 'odense', to: 'nord', ore: 35000, ref: 'fee' } as const

test('only available funds can move, each reference once', () => {
  const w = newWorld()
  reserve(w, fee)
  expect(available(w, 'odense')).toBe(365000)
  expect(w.cash.odense).toBe(400000)
  const before = structuredClone(w)
  expect(() => reserve(w, fee)).toThrow()
  expect(() => pay(w, { ...fee, ref: 'other', ore: 365001 })).toThrow()
  expect(w).toEqual(before)
  pay(w, { ...fee, ref: 'other', ore: 365000 })
  settle(w, fee.ref)
  expect(w.cash.odense).toBe(0)
  expect(w.cash.nord).toBe(600000)
  expect(Object.values(w.cash).reduce((a,b) => a+b)).toBe(2000000)
  const after = structuredClone(w)
  expect(() => settle(w, fee.ref)).toThrow()
  expect(() => reserve(w, fee)).toThrow()
  expect(w).toEqual(after)
  expect(w.ledger.map(e => e.type)).toEqual(['reserve', 'payment', 'settle'])
})

test.each([-1, 0, 0.1, NaN, 2 ** 53])('rejects invalid øre %s', ore => {
  const w = newWorld()
  expect(() => pay(w, { ...fee, ore })).toThrow()
  expect(w).toEqual(newWorld())
})

test('credit overflow never debits the payer', () => {
  const w = newWorld()
  w.cash.nord = Number.MAX_SAFE_INTEGER
  const before = structuredClone(w)
  expect(() => pay(w, fee)).toThrow('overflow')
  expect(w).toEqual(before)
})
