import { lastDay, nextDay } from './calendar'
import { available } from './ledger'
import { quote } from './offers'
import type { Actor, World } from './world'

export interface Rule {
  day: string
  position: number
  truckId: string
  consume?: true
  minimum: number | null
}

export function configure(w: World, actor: Actor, truckId: string, minimum: number | null, consume = false) {
  if (actor !== 'player' || w.nordShares.player <= 50 ||
      !w.trucks.some(t => t.id === truckId && t.owner === 'nord')) throw Error('No control')
  if (minimum !== null && (!Number.isSafeInteger(minimum) || minimum < 0)) throw Error('Invalid minimum')
  w.rules.push({ day: w.day, position: w.ledger.length, truckId, minimum, ...(consume && minimum !== null ? { consume: true as const } : {}) })
}

export function dispatch(w: World, truckId: string) {
  const minimum = w.rules.filter(r => r.truckId === truckId).at(-1)?.minimum
  if (minimum == null) return { reason: 'OFF' }
  const truck = w.trucks.find(t => t.id === truckId && t.owner === 'nord')
  if (!truck || w.nordShares.player <= 50) return { reason: 'NO CONTROL' }
  if (truck.busy) return { reason: 'BUSY' }
  if (w.market?.loan?.plan.some(i => i.status === 'overdue')) return { reason: 'ARREARS' }
  const open = w.offers.filter(o => o.status === 'open' && o.origin === truck.location && o.kg <= truck.capacityKg)
  if (!open.length) return { reason: 'NO AVAILABLE LOAD' }
  const best = open.map(o => ({ o, ...quote(o, truck) })).sort((a,b) => b.perDay - a.perDay)[0]
  if (best.perDay < minimum) return { reason: 'BELOW MINIMUM' }
  if (best.o.wage > available(w, 'nord')) return { reason: 'WAGE NOT COVERED' }
  if (best.o.fee > available(w, best.o.mill)) return { reason: 'FEE NOT COVERED' }
  let day = w.day
  for (let i=0; i<best.o.days; i++) {
    if (day === lastDay) return { reason: 'AFTER 2050' }
    day = nextDay(day)
  }
  return { reason: 'READY', offerId: best.o.id }
}
