import { borrow } from './loan'
import { purchase } from './fleet'
import { restore, save } from './save'
import { expect, test } from 'vitest'
import { book, advanceDay } from './freight'
import { newWorld } from './world'
import { accounts, bookValue, statement } from './statement'

function deliver(day: string) {
  const w = newWorld()
  w.day = day
  book(w, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: 'offer-odense' })
  advanceDay(w)
  advanceDay(w)
  return w
}

test('Nord cash and contribution exclude reservations', () => {
  const report = statement(deliver('1950-01-01'), '1950-01')
  expect(report).toMatchObject({ openingCash: 200000, income: 35000, wages: 12000,
    incoming: 35000, outgoing: 12000, contribution: 23000, closingCash: 223000 })
  expect(report.entries.map(e => e.day)).toEqual(['1950-01-01', '1950-01-03'])
})

test('cross-month trip posts once on each payment date', () => {
  const w = deliver('1950-01-31')
  const jan = statement(w, '1950-01')
  const feb = statement(w, '1950-02')
  expect(jan.entries).toMatchObject([{ day: '1950-01-31', ore: 12000 }])
  expect(feb.entries).toMatchObject([{ day: '1950-02-02', ore: 35000 }])
  expect(feb.openingCash).toBe(jan.closingCash)
  expect(feb.closingCash).toBe(w.cash.nord)
  expect(jan.contribution + feb.contribution).toBe(23000)
})

test('monthly equity reconciles independently against earnings, including final depreciation', () => {
  const w = newWorld('campaign')
  borrow(w, 'player', 'nord')
  purchase(w, 'player', 'nord', 'truck-02')
  const opening = accounts(w, '1950-01')
  expect(opening).toMatchObject({ closingCash: 50000, assets: 550000, equity: 450000,
    liabilities: 100000, trucks: 500000, result: 0, cashFlow: -150000 })
  while (w.day < '1950-03-01') advanceDay(w)
  const jan = accounts(w, '1950-01')
  const feb = accounts(w, '1950-02')
  expect(jan.depreciation).toBe(7500)
  expect(feb).toMatchObject({ result: -8500, cashFlow: -11000, interest: 1000, liabilities: 90000 })
  expect(feb.equity).toBe(opening.equity + jan.result + feb.result)
  expect(feb.assets).toBe(feb.equity + feb.liabilities)
  expect(accounts(restore(save(w)), '1950-02')).toEqual(feb)
  expect(bookValue(250001, 59)).toBe(28751)
  expect(bookValue(250001, 60)).toBe(25000)
  expect(bookValue(250001, 61)).toBe(25000)
})
