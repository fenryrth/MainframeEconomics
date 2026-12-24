import { expect, test } from 'vitest'
import { newWorld } from './world'
import { advanceDay, book } from './freight'
import { borrow, repayArrears } from './loan'
import { purchase } from './fleet'
import { windUp } from './insolvency'
import { restore, save } from './save'
import { accounts } from './statement'

test('three unpaid instalments liquidate only Nord and distribute the surplus once', () => {
  const w = newWorld('campaign')
  borrow(w, 'player', 'nord')
  purchase(w, 'player', 'nord', 'truck-02')
  while (w.day < '1950-07-31') advanceDay(w)
  expect(w.market!.closure).toBeUndefined()
  expect(w.market!.loan!.plan.filter(i => i.status === 'overdue')).toHaveLength(2)
  advanceDay(w)
  const closure = w.market!.closure!
  expect(closure).toMatchObject({ day: '1950-08-01', claim: 61500, bankPaid: 61500, bankLoss: 0 })
  expect(w.cash.player).toBe(500000 + closure.ownerPaid)
  expect(w.cash.nord).toBe(0)
  expect(w.trucks.filter(t => t.owner === 'dealer')).toHaveLength(2)
  expect(w.trucks.some(t => t.owner === 'west')).toBe(true)
  expect(restore(save(w))).toEqual(w)
  expect(accounts(w, '1950-08')).toMatchObject({ liabilities: 0, assets: 0, equity: 0 })
  const before = save(w)
  windUp(w)
  expect(save(w)).toBe(before)
  expect(Object.values(w.cash).reduce((a,b) => a+b)).toBe(3800000)
})

test('in-flight freight settles before liquidation and new orders cease', () => {
  const w = newWorld('campaign')
  borrow(w, 'player', 'nord')
  const order = { actor: 'player', company: 'nord', offerId: 'offer-odense', truckId: 'truck-01' } as const
  book(w, order)
  for (const i of w.market!.loan!.plan.slice(0,3)) i.status = 'overdue'
  advanceDay(w)
  expect(w.market!.closure).toBeUndefined()
  expect(() => book(w, order)).toThrow('liquidation')
  expect(() => repayArrears(w, 'player', 'nord')).toThrow('liquidation')
  advanceDay(w)
  expect(w.receipts).toHaveLength(1)
  expect(w.market!.closure?.day).toBe('1950-01-03')
  expect(w.holds).toHaveLength(0)
})

test('loss is not a payment and a fully depreciated truck still changes hands', () => {
  const w = newWorld('campaign')
  borrow(w, 'player', 'nord')
  w.day = '1960-01-01'
  w.cash.nord = 0
  for (const i of w.market!.loan!.plan.slice(0,3)) i.status = 'overdue'
  const bank = w.cash.bank!
  windUp(w)
  expect(w.market!.closure).toMatchObject({ bankPaid: 20000, bankLoss: 82700, ownerPaid: 0 })
  expect(w.cash.bank).toBe(bank + 20000)
  expect(w.trucks[0].owner).toBe('dealer')
  expect(w.ledger.some(e => e.ore === 82700)).toBe(false)
})
