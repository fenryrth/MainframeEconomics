import { expect, test } from 'vitest'
import { borrow, schedule, serviceDebt, repayArrears } from './loan'
import { book, advanceDay } from './freight'
import { restore, save } from './save'
import { statement } from './statement'
import { newWorld } from './world'

test('financing moves existing cash without affecting contribution', () => {
  const w = newWorld('campaign')
  book(w, { actor: 'player', company: 'nord', offerId: 'offer-odense', truckId: 'truck-01' })
  borrow(w, 'player', 'nord')
  expect(w.cash).toMatchObject({ bank: 900000, nord: 288000, player: 500000 })
  expect(w.market!.loan?.outstanding).toBe(100000)
  expect(statement(w, '1950-01')).toMatchObject({ incoming: 100000, income: 0, contribution: -12000 })
  expect(restore(save(w))).toEqual(w)
  expect(() => borrow(w, 'player', 'nord')).toThrow()
})

test('inadequate bank funds and wrong owner leave balances and loan untouched', () => {
  const w = newWorld('campaign')
  w.cash.bank = 99999
  const before = save(w)
  expect(() => borrow(w, 'player', 'nord')).toThrow()
  expect(() => borrow(w, 'households', 'nord')).toThrow()
  expect(save(w)).toBe(before)
})

test('principal fully amortizes, including after a short month', () => {
  const plan = schedule('2000-01-31')
  expect(plan[0]).toMatchObject({ day: '2000-02-29', payment: 10000, interest: 1000, remaining: 90000 })
  expect(plan[1].day).toBe('2000-03-31')
  expect(plan.at(-1)?.remaining).toBe(0)
})

test('automatic instalments split interest and principal until fully repaid', () => {
  const w = newWorld('campaign')
  borrow(w, 'player', 'nord')
  while (w.day < '1950-02-01') advanceDay(w)
  expect(w.market!.loan!.outstanding).toBe(90000)
  expect(w.cash.bank).toBe(911000)
  expect(w.cash.nord).toBe(289000)
  expect(w.ledger.filter(e => e.ref.startsWith('due-')).map(e => e.ore)).toEqual([10000, 1000])
  expect(restore(save(w))).toEqual(w)
  while (w.day < '1950-11-02') advanceDay(w)
  expect(w.market!.loan!.outstanding).toBe(0)
  expect(w.cash.nord).toBe(194500)
  expect(w.cash.bank).toBe(1005500)
  expect(w.ledger.filter(e => e.ref.endsWith(':interest'))).toHaveLength(10)
})

test('missed instalment is recorded once and can be paid later', () => {
  const w = newWorld('campaign')
  borrow(w, 'player', 'nord')
  w.day = '1950-02-01'
  w.cash.nord = 10999
  serviceDebt(w)
  serviceDebt(w)
  expect(w.market!.loan!.plan.filter(i => i.status === 'overdue')).toHaveLength(1)
  expect(() => repayArrears(w, 'player', 'nord')).toThrow()
  expect(w.cash.nord).toBe(10999)
  w.day = '1950-02-02'
  w.cash.nord++
  repayArrears(w, 'player', 'nord')
  expect(w.cash.nord).toBe(0)
  expect(w.market!.loan!.outstanding).toBe(90000)
  expect(() => repayArrears(w, 'player', 'nord')).toThrow()
})
