import { field, millWage, flourPrice } from '../data/campaign'
import { nextDay } from './calendar'
import { available, pay } from './ledger'
import type { World, Mill } from './world'

export interface GoodsEntry {
  day: string
  ref: string
  lotId: string
  kg: number
  type: 'harvest' | 'purchase' | 'mill' | 'sale' | 'consume'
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
  lot.basis = field.grainPrice
  w.market.costs[mill].inventory += field.grainPrice
  w.market.goods.push({ day: w.day, ref, lotId: lot.id, kg: lot.kg, type: 'purchase', from: 'farm', to: mill })
  return lot
}

// A lot keeps its ID through the 1:1 conversion. Consumption removes it
// from stock, while the journal records the full quantity and counterparties.
export function processGrain(w: World, mill: Mill) {
  if (!w.market) return
  const grain = w.lots.find(l => l.owner === mill && l.location === mill &&
    l.product === 'grain' && l.kg === field.kg)
  if (grain && available(w, mill) >= millWage) {
    const ref = 'mill-' + grain.id
    pay(w, { from: mill, to: 'households', ore: millWage, ref })
    grain.product = 'flour'
    grain.basis = (grain.basis ?? 0) + millWage
    w.market.costs[mill].inventory += millWage
    w.market.goods.push({ day: w.day, ref, lotId: grain.id, kg: grain.kg,
      type: 'mill', from: 'grain', to: 'flour' })
  }
  const flour = w.lots.find(l => l.owner === mill && l.location === mill && l.product === 'flour')
  if (!flour || available(w, 'households') < flourPrice) return
  const ref = 'sale-' + flour.id
  pay(w, { from: 'households', to: mill, ore: flourPrice, ref })
  const costs = w.market.costs[mill]
  costs.revenue += flourPrice
  costs.inventory -= flour.basis!
  costs.expenses += flour.basis!
  flour.owner = 'households'
  const goods = { day: w.day, ref, lotId: flour.id, kg: flour.kg }
  w.market.goods.push({ ...goods, type: 'sale', from: mill, to: 'households' })
  w.lots.splice(w.lots.indexOf(flour), 1)
  w.market.goods.push({ ...goods, type: 'consume', from: 'households', to: 'consumption' })
}

export function production(w: World) {
  if (!w.market) return
  harvest(w)
  processGrain(w, 'odense')
  processGrain(w, 'aalborg')
}
