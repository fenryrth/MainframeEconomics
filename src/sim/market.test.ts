import { expect, test } from 'vitest'
import { advanceDay, book } from './freight'
import { post, updateExchange } from './exchange'
import { bid, blockedFlourBudget, recentBids, recentPayments, farmBonus } from './market'
import { restore, save } from './save'
import { newWorld } from './world'

test('bids rise with shortage, limited by funds, target and maximum', () => {
  expect(bid('odense', 0, 100000)).toBe(35000)
  expect(bid('odense', 10000, 100000)).toBe(30000)
  expect(bid('odense', 0, 26000)).toBe(26000)
  expect(bid('odense', 0, 24999)).toBeUndefined()
  expect(bid('odense', 20000, 100000)).toBeUndefined()
  expect(bid('aalborg', 0, 100000)).toBe(40000)
})

test('deliver two successive loads, never order a second in transit', () => {
  const w = newWorld('campaign')
  for (let i = 0; i < 2; i++) {
    const offer = w.offers.find(o => o.mill === 'odense' && o.status === 'open')!
    expect(w.lots.find(l => l.id === offer.lotId)?.owner).toBe('odense')
    book(w, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: offer.id })
    advanceDay(w)
    expect(w.offers.filter(o => o.mill === 'odense' && o.status !== 'delivered')).toHaveLength(1)
    advanceDay(w)
    expect(restore(save(w))).toEqual(w)
  }
  expect(w.cash.nord).toBe(246000)
  expect(w.receipts).toHaveLength(2)
})

import { available } from './ledger'

test('90 days of competition conserve money and reconcile each product daily', () => {
  const w = newWorld('campaign')
  expect(recentPayments(w)).toEqual([])
  for (let i = 0; i < 90; i++) {
    advanceDay(w)
    const goods = w.market!.goods
    const kg = (type: string) => goods.filter(g => g.type === type).reduce((s,g) => s + g.kg, 0)
    const stock = (product: string) => w.lots.filter(l => l.product === product).reduce((s,l) => s + l.kg, 0)
    expect(stock('grain')).toBe(20000 + kg('harvest') - kg('mill'))
    expect(stock('flour')).toBe(kg('mill') - kg('consume'))
    expect(Object.values(w.cash).reduce((s,n) => s+n, 0)).toBe(3800000)
    for (const actor of Object.keys(w.cash) as (keyof typeof w.cash)[]) {
      expect(available(w, actor)).toBeGreaterThanOrEqual(0)
    }
    expect(new Set(w.receipts.map(r => r.offerId)).size).toBe(w.receipts.length)
    expect(recentBids(w).every(b => Date.parse(w.day) - Date.parse(b.day) < 30 * 86400000)).toBe(true)
    if (i === 29 || i === 89) {
      const loaded = restore(save(w))
      expect(recentBids(loaded)).toEqual(recentBids(w))
      expect(recentPayments(loaded)).toEqual(recentPayments(w))
      expect(loaded).toEqual(w)
    }
  }
  expect(w.receipts).toHaveLength(29)
  expect(w.ledger.filter(e => e.ref.startsWith('west-dividend-'))).toHaveLength(3)
  expect(w.trips).toHaveLength(1)
  const dividends = w.ledger.filter(e => e.to === 'households' && e.ref.startsWith('div-'))
    .reduce((n,e) => n + e.ore, 0)
  expect(dividends).toBe(25860)
  const bonuses = w.ledger.filter(e => e.ref.startsWith('farm-bonus-')).reduce((n,e) => n + e.ore, 0)
  expect(bonuses).toBe(18360)
  expect(w.receipts.filter(r => r.mill === 'aalborg' && r.fee === 40000)).toHaveLength(13)
  expect(w.cash.households).toBe(525000 + dividends + bonuses - 13 * 10000)
  expect(w.cash.west).toBe(200000)
})

test('farm workers receive only cash above the production reserve', () => {
  const w = newWorld('campaign')
  farmBonus(w)
  expect(w.ledger).toHaveLength(0)
  w.cash.farm = 155000
  farmBonus(w)
  farmBonus(w)
  expect(w.cash.farm).toBe(150000)
  expect(w.cash.households).toBe(505000)
  expect(w.ledger).toHaveLength(1)
})

test('unsold flour warning uses unreserved funds until the share bid expires', () => {
  const w = newWorld('campaign')
  w.cash.households = 65000
  post(w, { id: 'reserved', side: 'bid', owner: 'households', mill: 'odense',
    price: 1200, count: 10, expires: '1950-01-08' })
  expect(blockedFlourBudget(w)).toBeUndefined()
  w.lots[0].product = 'flour'
  expect(blockedFlourBudget(w)).toBe(53000)
  w.day = '1950-01-08'
  updateExchange(w)
  expect(blockedFlourBudget(w)).toBeUndefined()
})
