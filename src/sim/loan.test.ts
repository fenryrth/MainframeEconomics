import { expect, test } from 'vitest'
import { borrow, schedule } from './loan'
import { book } from './freight'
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
  expect(plan[0]).toEqual({ day: '2000-02-29', payment: 10000, interest: 1000, remaining: 90000 })
  expect(plan[1].day).toBe('2000-03-31')
  expect(plan.at(-1)?.remaining).toBe(0)
})
