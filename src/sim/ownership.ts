import { bids } from '../data/campaign'
import { available } from './ledger'
import { firstDay } from './calendar'
import type { Actor, Mill, World } from './world'

export const mills: Mill[] = ['odense', 'aalborg']

export interface Register {
  issued: number
  holders: Partial<Record<Actor, number>>
}

export function registers(): Record<Mill, Register> {
  return {
    odense: { issued: 100, holders: { households: 60, farm: 40 } },
    aalborg: { issued: 100, holders: { households: 60, dealer: 40 } },
  }
}

export function validateShares(w: World) {
  if (!w.market) return
  for (const mill of mills) {
    const { issued, holders } = w.market.books[mill]
    let total = 0
    for (const [owner, shares] of Object.entries(holders)) {
      if (!Object.hasOwn(w.cash, owner) || !Number.isSafeInteger(shares) || shares < 0) {
        throw Error('Invalid shareholding')
      }
      total += shares
    }
    if (issued !== 100 || total !== issued) throw Error('Shares do not reconcile')
  }
}

export function controls(register: Register, actor: Actor) {
  return (register.holders[actor] ?? 0) * 2 > register.issued
}

export function millAccounts(w: World, mill: Mill) {
  const payments = w.ledger.filter(e => e.from === mill && e.type !== 'reserve')
  const cost = new Map(payments.map(e => [e.ref, e.ore]))
  let inventory = 0
  let expenses = 0
  // Opening grain has no recorded purchase price. Capitalise grain, freight
  // and milling by lot until the flour is sold.
  for (const offer of w.offers.filter(o => o.mill === mill)) {
    const id = offer.lotId
    const basis = (cost.get('buy-' + id) ?? 0) + (cost.get(offer.id) ?? 0) + (cost.get('mill-' + id) ?? 0)
    if (w.lots.some(l => l.id === id)) inventory += basis
    else expenses += basis
  }
  const revenue = w.ledger.filter(e => e.to === mill && e.ref.startsWith('sale-'))
    .reduce((n,e) => n + e.ore, 0)
  return { revenue, expenses, inventory, profit: revenue - expenses }
}

// Investor rule in øre. A mill has no loan facility in this scenario.
// Discount negative earnings too. Round bids down to whole øre.
export function investorPrice(profit: number, cash: number, debt: number) {
  return Math.max(100, 1200 + Math.floor(profit / 200) + Math.floor((cash - debt - 400000) / 1000))
}

export function security(w: World, mill: Mill) {
  const earnings = millAccounts(w, mill)
  const cash = available(w, mill)
  const debt = 0
  const trades = w.market!.trades.filter(t => t.mill === mill).slice(-10)
  const last = trades.at(-1)
  const price = investorPrice(earnings.profit, cash, debt)
  // Use only completed sales in the trailing year. Each cost belongs to one lot.
  const cutoff = Date.parse(w.day) - 365 * 86400000
  let annual = 0
  if (last && cutoff >= Date.parse(firstDay)) {
    const costs = new Map(w.ledger.filter(e => e.from === mill && e.type !== 'reserve').map(e => [e.ref, e.ore]))
    for (const sale of w.ledger.filter(e => e.to === mill && e.ref.startsWith('sale-') && Date.parse(e.day) > cutoff)) {
      const lot = sale.ref.slice(5)
      const offer = w.offers.find(o => o.lotId === lot)!
      annual += sale.ore - (costs.get('buy-' + lot) ?? 0) - (costs.get(offer.id) ?? 0) - (costs.get('mill-' + lot) ?? 0)
    }
  }
  const pe = last && annual > 0 ? last.price * w.market!.books[mill].issued / annual : undefined
  return { ...earnings, cash, debt, price, trades, last, pe }
}

export function setLimit(w: World, actor: Actor, mill: Mill, limit: number) {
  if (!w.market || actor !== 'player' || !controls(w.market.books[mill], actor)) {
    throw Error('Majority required')
  }
  if (!Number.isSafeInteger(limit) || limit < bids[mill].min || limit > bids[mill].max) {
    throw Error('Outside permitted range')
  }
  w.market.decisions.push({ day: w.day, position: w.ledger.length, issuer: mill, limit })
}

export function maximum(w: World, mill: Mill) {
  let cap = bids[mill].max
  for (const d of w.market?.decisions ?? []) {
    if (d.issuer === mill && 'limit' in d) cap = d.limit
  }
  return cap
}
