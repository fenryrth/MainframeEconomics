import { reorder } from './market'
import { production } from './production'
import { lastDay, nextDay } from './calendar'
import { pay, reserve, settle } from './ledger'
import { quote } from './offers'
import type { Actor, Mill, World } from './world'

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
  const authorized = (company === 'nord' && actor === 'player' && w.nordShares.player > 50) ||
    (company === 'west' && actor === 'households' && (w.market?.westShares.households ?? 0) > 50)
  if (!authorized) {
    throw Error('No authority for this company')
  }
  const offer = w.offers.find(o => o.id === offerId)
  const truck = w.trucks.find(t => t.id === truckId)
  if (!offer || offer.status !== 'open') {
    const winner = [...w.trips, ...w.receipts].find(t => t.offerId === offerId)
    throw Error(winner ? 'Contract taken by ' + winner.company.toUpperCase() + ' FREIGHT' : 'Contract unavailable')
  }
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
  w.trips.push({ actor, company, truckId, offerId, arrival, departure: w.day, lotId: lot.id, kg: lot.kg })
  Object.assign(world, w)
}

export interface Receipt extends Trip {
  mill: Mill
  fee: number
  wage: number
  net: number
}

export function advanceDay(world: World) {
  if (world.day === lastDay) return
  const day = nextDay(world.day)
  if (!world.trips.some(t => t.arrival === day)) {
    world.day = day
    production(world)
    reorder(world)
    return
  }
  const w = structuredClone(world)
  w.day = day
  for (const trip of w.trips.filter(t => t.arrival === day)) {
    const offer = w.offers.find(o => o.id === trip.offerId)!
    const truck = w.trucks.find(t => t.id === trip.truckId)!
    const lot = w.lots.find(l => l.id === trip.lotId)!
    if (offer.status !== 'booked' || !truck.busy || lot.location !== truck.id) {
      throw Error('Inconsistent delivery')
    }
    settle(w, offer.id)
    lot.location = offer.mill
    offer.status = 'delivered'
    truck.busy = false
    truck.location = offer.origin
    const { mill, fee, wage } = offer
    w.receipts.push({ ...trip, mill, fee, wage, net: quote(offer, truck).net })
  }
  w.trips = w.trips.filter(t => t.arrival !== day)
  production(w)
  reorder(w)
  Object.assign(world, w)
}
