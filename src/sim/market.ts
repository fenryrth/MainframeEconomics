import { maximum } from './ownership'
import { deadline } from './offers'
import { capital, bids, field, flourPrice, millWage, targetKg } from '../data/campaign'
import { routes } from '../data/freight'
import { available, pay } from './ledger'
import { buyGrain } from './production'
import type { Mill, World } from './world'

export function stock(w: World, mill: Mill) {
  return w.lots.filter(l => l.owner === mill && l.location === mill).reduce((s, l) => s + l.kg, 0)
}

// Stock orders can tie up cash even when the displayed balance exceeds the price.
export function blockedFlourBudget(w: World) {
  const budget = available(w, 'households')
  if (budget < flourPrice && w.lots.some(l => l.product === 'flour')) return budget
}

export function bid(mill: Mill, kg: number, budget: number) {
  const { min, max } = bids[mill]
  if (kg >= targetKg || budget < min) return
  const shortage = targetKg - kg
  return Math.min(budget, max, min + Math.floor((max - min) * shortage / targetKg))
}

export function reorder(w: World) {
  if (!w.market || !w.lots.some(l => l.owner === 'farm')) return
  // Prefer the mill that has waited longest since its last offer.
  const last = (mill: Mill) => w.offers.map(o => o.mill).lastIndexOf(mill)
  for (const route of [...routes].sort((a,b) => last(a.mill) - last(b.mill))) {
    const { mill } = route
    if (w.offers.some(o => o.mill === mill && o.status !== 'delivered')) continue
    const kg = stock(w, mill)
    const fee = bid(mill, kg, Math.min(flourPrice - field.grainPrice - millWage, maximum(w, mill), available(w, mill) - field.grainPrice - millWage))
    if (!fee) continue
    const lot = buyGrain(w, mill)
    if (!lot) return
    w.offers = [...w.offers, {
      ...route, fee, posted: w.day, deadline: deadline(w.day), id: 'offer-' + w.nextId++, lotId: lot.id, origin: lot.location,
      kg: lot.kg, status: 'open', stockAtBid: kg,
    }]
    return
  }
}

// Derive the chart from actual postings. No daily values are interpolated.
export function recentBids(w: World) {
  const cutoff = Date.parse(w.day) - 29 * 86_400_000
  return w.offers.flatMap(o => o.posted && Date.parse(o.posted) >= cutoff
    ? [{ day: o.posted, mill: o.mill, fee: o.fee }] : [])
}

export function recentPayments(w: World) {
  return w.ledger.filter(e => e.type !== 'reserve').slice(-4).reverse()
}

// West is wholly owned by households. Retain opening working capital,
// then distribute whole øre per share, leaving the remainder in West.
export function distributeWestSurplus(w: World) {
  if (w.market?.westShares.households !== 100) return
  const shares = w.market.westShares.households
  const surplus = available(w, 'west') - capital.west
  const perShare = Math.floor(surplus / shares)
  if (perShare > 0) pay(w, { from: 'west', to: 'households', ore: shares * perShare,
    ref: 'west-dividend-' + w.day.slice(0, 7) })
}

// The farm retains 1,500 DKK for production. A documented profit-sharing
// payment returns any excess working cash to farm workers each month.
export function farmBonus(w: World) {
  if (!w.market) return
  const excess = available(w, 'farm') - 150_000
  if (excess > 0) pay(w, { from: 'farm', to: 'households', ore: excess,
    ref: 'farm-bonus-' + w.day.slice(0,7) })
}
