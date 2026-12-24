import { field } from '../data/campaign'
import { nextDay } from './calendar'
import { available, pay } from './ledger'
import type { World, Mill } from './world'

export interface GoodsEntry {
  day: string
  ref: string
  lotId: string
  kg: number
  type: 'harvest' | 'purchase'
  from: string
  to: string
}

export function harvest(w: World) {
  const market = w.market
  if (!market || w.day < market.nextHarvest || w.lots.some(l => l.owner === 'farm') ||
      available(w, 'farm') < field.harvestWage) return
  const id = 'harvest-' + w.nextId
  pay(w, { from: 'farm', to: 'households', ore: field.harvestWage, ref: id })
  w.nextId++
  w.lots.push({ id, product: 'grain', kg: field.kg, location: 'aarhus', owner: 'farm' })
  market.goods.push({ day: w.day, ref: id, lotId: id, kg: field.kg, type: 'harvest', from: field.id, to: 'farm' })
  market.nextHarvest = w.day
  for (let i = 0; i < field.interval; i++) market.nextHarvest = nextDay(market.nextHarvest)
  return id
}

export function buyGrain(w: World, mill: Mill) {
  const lot = w.lots.find(l => l.owner === 'farm' && l.location === 'aarhus' && l.product === 'grain')
  if (!w.market || !lot || available(w, mill) < field.grainPrice) return
  const ref = 'buy-' + lot.id
  pay(w, { from: mill, to: 'farm', ore: field.grainPrice, ref })
  lot.owner = mill
  w.market.goods.push({ day: w.day, ref, lotId: lot.id, kg: lot.kg, type: 'purchase', from: 'farm', to: mill })
  return lot
}
