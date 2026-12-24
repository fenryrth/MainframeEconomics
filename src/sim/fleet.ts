import { truckPrice } from '../data/campaign'
import { pay } from './ledger'
import type { Actor, World } from './world'

export function purchase(w: World, actor: Actor, company: Actor, truckId: string) {
  if (!w.market || actor !== 'player' || company !== 'nord' || w.nordShares.player <= 50) {
    throw Error('No authority for purchase')
  }
  const truck = w.trucks.find(t => t.id === truckId)
  if (!truck || truck.id !== 'truck-02' || truck.owner !== 'dealer' || truck.busy ||
      truck.location !== 'aarhus') throw Error('Truck unavailable')
  pay(w, { from: company, to: 'dealer', ore: truckPrice, ref: 'buy-truck-02' })
  truck.owner = company
}
