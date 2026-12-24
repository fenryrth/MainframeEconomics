import { routes } from '../data/freight'
import type { Mill, World } from './world'

export interface Offer {
  id: string
  mill: Mill
  lotId: string
  origin: string
  kg: number
  days: number
  fee: number
  wage: number
  stockAtBid?: number
  status: 'open' | 'booked' | 'delivered'
}

export function initialOffers(): Offer[] {
  return routes.map(route => ({
    ...route, id: 'offer-' + route.mill, lotId: 'grain-' + route.mill,
    origin: 'aarhus', kg: 10_000, status: 'open',
  }))
}

export function quote(offer: Offer, truck: World['trucks'][number]) {
  const { days, kg, fee, wage } = offer
  if (![days, kg, fee, wage].every(v => Number.isSafeInteger(v) && v > 0)) throw Error('Invalid terms')
  if (kg > truck.capacityKg) throw Error('Load exceeds capacity')
  const net = fee - wage
  // Only the displayed daily comparison is rounded to the nearest øre.
  return { net, perDay: Math.round(net / days) }
}
