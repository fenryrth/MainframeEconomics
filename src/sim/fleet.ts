import { inDefault } from './loan'
import { bookValue } from './statement'
import { firstDay } from './calendar'
import { truckPrice, fleetPolicy } from '../data/campaign'
import { pay } from './ledger'
import type { Actor, World } from './world'

export function purchase(w: World, actor: Actor, company: Actor, truckId: string) {
  if (inDefault(w)) throw Error('Company in liquidation')
  if (!w.market || actor !== 'player' || company !== 'nord' || w.nordShares.player <= 50) {
    throw Error('No authority for purchase')
  }
  const truck = w.trucks.find(t => t.id === truckId)
  if (!truck || truck.id !== 'truck-02' || truck.owner !== 'dealer' || truck.busy ||
      truck.location !== 'aarhus') throw Error('Truck unavailable')
  pay(w, { from: company, to: 'dealer', ore: truckPrice, ref: 'buy-truck-02' })
  truck.owner = company
}

export function resaleValue(w: World, truckId: string) {
  const purchased = w.ledger.find(e => e.ref === 'buy-' + truckId)
  const acquired = purchased?.day ?? firstDay
  const age = (Number(w.day.slice(0,4)) - Number(acquired.slice(0,4))) * 12 +
    Number(w.day.slice(5,7)) - Number(acquired.slice(5,7))
  const value = bookValue(purchased?.ore ?? fleetPolicy.openingValue, age)
  return Math.floor(value * fleetPolicy.resaleBps / 10_000)
}

export function sell(w: World, actor: Actor, company: Actor, id: string) {
  if (inDefault(w)) throw Error('Company in liquidation')
  if (!w.market || actor !== 'player' || company !== 'nord' || w.nordShares.player <= 50) {
    throw Error('No authority for sale')
  }
  const truck = w.trucks.find(t => t.id === id)
  if (!truck || truck.busy || truck.owner !== company || truck.location !== 'aarhus') {
    throw Error('Truck unavailable')
  }
  pay(w, { from: 'dealer', to: company, ore: resaleValue(w, id), ref: 'resale-' + id })
  truck.owner = 'dealer'
}
