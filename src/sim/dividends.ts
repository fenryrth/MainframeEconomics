import { lastDay, nextDay } from './calendar'
import { available, pay, recorded, validate } from './ledger'
import { controls, millAccounts, mills, type Register } from './ownership'
import { accounts } from './statement'
import { fleetPolicy } from '../data/campaign'
import { opening } from '../data/freight'
import type { Actor, Mill, World } from './world'

export type Issuer = 'nord' | Mill
export interface Decision {
  day: string
  position: number
  issuer: Issuer
  perShare: number
}

export function register(w: World, issuer: Issuer): Register {
  return issuer === 'nord' ? { holders: w.nordShares, issued: 100 } : w.market!.books[issuer]
}

export function distributable(w: World, issuer: Issuer) {
  const earnings = issuer === 'nord'
    ? accounts(w, w.day.slice(0,7)).equity - opening.nord - fleetPolicy.openingValue
    : millAccounts(w, issuer).profit - w.market!.costs[issuer].dividends
  return Math.max(0, Math.floor(Math.min(earnings, available(w, issuer)) / register(w, issuer).issued))
}

export function declare(w: World, actor: Actor, issuer: Issuer, perShare: number) {
  const market = w.market
  if (!market || actor !== 'player' || !controls(register(w, issuer), actor) || w.day === lastDay ||
      (issuer === 'nord' && market.loan?.plan.some(i => i.status === 'overdue'))) throw Error('Not authorized')
  if (!Number.isSafeInteger(perShare) || perShare <= 0 || perShare > distributable(w, issuer)) {
    throw Error('Insufficient profit or available cash')
  }
  if (market.decisions.some(d => 'perShare' in d && d.issuer === issuer && d.day === w.day)) throw Error('Already declared')
  market.decisions.push({ day: w.day, position: w.ledger.length, issuer, perShare })
}

function distribute(w: World, issuer: Issuer, perShare: number) {
  const book = register(w, issuer)
  if (perShare <= 0 || perShare > distributable(w, issuer)) return
  const payments = Object.entries(book.holders).filter(([,n]) => n > 0).map(([owner,count]) => ({
    from: issuer, to: owner as Actor, ore: count * perShare, ref: `div-${issuer}-${w.day}-${owner}`,
  }))
  for (const payment of payments) validate(w, payment)
  for (const payment of payments) pay(w, payment)
  if (issuer !== 'nord') w.market!.costs[issuer].dividends += perShare * book.issued
}

export function dividends(w: World) {
  if (!w.market) return
  for (const issuer of ['nord' as const, ...mills]) {
    const decision = w.market.decisions.find((d): d is Decision => 'perShare' in d && d.issuer === issuer && nextDay(d.day) === w.day)
    if (!decision && (issuer === 'nord' || !w.day.endsWith('-01'))) continue
    if (Object.keys(register(w,issuer).holders).some(owner =>
      recorded(w, `div-${issuer}-${w.day}-${owner}`))) continue
    if (decision) distribute(w, issuer, decision.perShare)
    else if (issuer !== 'nord' && w.day.endsWith('-01') && !controls(register(w, issuer), 'player')) {
      // Retain the mill's opening working capital and at least 75% of earnings.
      const surplus = available(w, issuer) - opening[issuer]
      distribute(w, issuer, Math.min(Math.floor(surplus / 100), Math.floor(distributable(w, issuer) / 4)))
    }
  }
}

// Opt-in company policy. With no debt and all shares held privately,
// cash above total opening equity is a conservative lower bound on
// retained earnings, even if the fleet were written down to zero.
export function spendSurplus(w: World) {
  const market = w.market
  if (!market || w.nordShares.player !== 100 || market.loan?.outstanding ||
      market.decisions.some(d => 'perShare' in d && d.issuer === 'nord' && d.day === w.day)) return
  const optedIn = w.trucks.some(t => t.owner === 'nord' && w.rules.filter(r => r.truckId === t.id).at(-1)?.consume)
  if (!optedIn) return
  const surplus = available(w, 'nord') - opening.nord - fleetPolicy.openingValue
  const ore = Math.floor(surplus / 100) * 100
  const ref = 'owner-income-' + w.day.slice(0,7)
  if (ore <= 0 || recorded(w, ref)) return
  pay(w, { from: 'nord', to: 'player', ore, ref })
  pay(w, { from: 'player', to: 'households', ore, ref: 'personal-services-' + w.day.slice(0,7) })
}
