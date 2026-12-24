import { expect, test } from 'vitest'
import { book, advanceDay } from './freight'
import { newWorld } from './world'
import { statement } from './statement'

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
