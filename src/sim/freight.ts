import { dispatch } from './dispatch'
import { dividends } from './dividends'
import { updateExchange } from './exchange'
import { windUp } from './insolvency'
import { inDefault, serviceDebt } from './loan'
import { distributeWestSurplus, reorder } from './market'
import { production } from './production'
import { lastDay, nextDay } from './calendar'
import { available, pay, reserve, settle } from './ledger'
import { quote } from './offers'
import type { Actor, Mill, World } from './world'

export interface Order {
  actor: Actor
  company: Actor
  truckId: string
  offerId: string
}

export interface Trip extends Order {
  automatic?: true
  departure: string
  arrival: string
  lotId: string
  kg: number
}

export function book(world: World, order: Order, automatic = false) {
  // Stage all changes, including both journal entries, before publishing them.
  const w = structuredClone(world)
  const { actor, company, truckId, offerId } = order
  if (company === 'nord' && inDefault(w)) throw Error('Company in liquidation')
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
  w.trips.push({ ...(automatic ? { automatic: true as const } : {}), actor, company, truckId, offerId, arrival, departure: w.day, lotId: lot.id, kg: lot.kg })
  Object.assign(world, w)
}

export interface Receipt extends Trip {
  mill: Mill
  fee: number
  wage: number
  net: number
}

function finishDay(w: World) {
  production(w)
  reorder(w)
  if (w.rules.length) {
    for (const truck of w.trucks.filter(t => t.owner === 'nord')) {
      const { offerId } = dispatch(w, truck.id)
      if (offerId) book(w, { actor: 'player', company: 'nord', truckId: truck.id, offerId }, true)
    }
  }
  if (!w.market) return
  const truck = w.trucks.find(t => t.owner === 'west')
  if (!truck || truck.busy) return
  // Highest net per day first. Stable ordering breaks ties by publication order.
  const offer = w.offers.filter(o => o.status === 'open' && o.deadline && o.deadline <= w.day &&
    o.fee > o.wage && o.wage <= available(w, 'west') && o.fee <= available(w, o.mill) &&
    o.kg <= truck.capacityKg && o.origin === truck.location)
    .sort((a,b) => quote(b, truck).perDay - quote(a, truck).perDay)[0]
  if (!offer) return
  let arrival = w.day
  for (let i = 0; i < offer.days; i++) {
    if (arrival === lastDay) return
    arrival = nextDay(arrival)
  }
  book(w, { actor: 'households', company: 'west', truckId: truck.id, offerId: offer.id })
}

export function advanceDay(world: World) {
  if (world.day === lastDay) return
  const day = nextDay(world.day)
  if (day.slice(0, 7) !== world.day.slice(0, 7)) distributeWestSurplus(world)
  if (!world.trips.some(t => t.arrival === day)) {
    world.day = day
    finishDay(world)
    serviceDebt(world)
    windUp(world)
    updateExchange(world)
    dividends(world)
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
  finishDay(w)
  serviceDebt(w)
  windUp(w)
  updateExchange(w)
  dividends(w)
  Object.assign(world, w)
}
