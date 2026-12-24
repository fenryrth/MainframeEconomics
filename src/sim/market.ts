import { deadline } from './offers'
import { bids, field, millWage, targetKg } from '../data/campaign'
import { routes } from '../data/freight'
import { available } from './ledger'
import { buyGrain } from './production'
import type { Mill, World } from './world'

export function stock(w: World, mill: Mill) {
  return w.lots.filter(l => l.owner === mill && l.location === mill).reduce((s, l) => s + l.kg, 0)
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
    const fee = bid(mill, kg, available(w, mill) - field.grainPrice - millWage)
    if (!fee) continue
    const lot = buyGrain(w, mill)
    if (!lot) return
    w.offers = [...w.offers, {
      ...route, fee, deadline: deadline(w.day), id: 'offer-' + w.nextId++, lotId: lot.id, origin: lot.location,
      kg: lot.kg, status: 'open', stockAtBid: kg,
    }]
    return
  }
}
