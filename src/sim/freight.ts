import { lastDay, nextDay } from './calendar'
import { pay, reserve } from './ledger'
import { quote } from './offers'
import type { Actor, World } from './world'

export interface Order {
  actor: Actor
  company: Actor
  truckId: string
  offerId: string
}

export interface Trip extends Order {
  departure: string
  arrival: string
  lotId: string
  kg: number
}

export function book(world: World, order: Order) {
  // Stage all changes, including both journal entries, before publishing them.
  const w = structuredClone(world)
  const { actor, company, truckId, offerId } = order
  if (actor !== 'player' || company !== 'nord' || w.nordShares.player <= 50) {
    throw Error('No authority for this company')
  }
  const offer = w.offers.find(o => o.id === offerId)
  const truck = w.trucks.find(t => t.id === truckId)
  if (!offer || offer.status !== 'open') throw Error('Contract unavailable')
  if (!truck || truck.busy || truck.owner !== company || truck.location !== offer.origin) {
    throw Error('Truck unavailable')
  }
  quote(offer, truck)
  const lot = w.lots.find(l => l.id === offer.lotId)
  if (!lot || lot.owner !== offer.mill || lot.location !== offer.origin ||
      lot.product !== 'grain' || lot.kg !== offer.kg) throw Error('Cargo unavailable')

  let arrival = w.day
  for (let i = 0; i < offer.days; i++) {
    if (arrival === lastDay) throw Error('Arrival after 2050')
    arrival = nextDay(arrival)
  }
  reserve(w, { from: offer.mill, to: company, ore: offer.fee, ref: offerId })
  pay(w, { from: company, to: 'households', ore: offer.wage, ref: offerId + ':wage' })
  truck.busy = true
  truck.location = 'in transit'
  lot.location = truck.id
  offer.status = 'booked'
  w.trips.push({ ...order, arrival, departure: w.day, lotId: lot.id, kg: lot.kg })
  Object.assign(world, w)
}
