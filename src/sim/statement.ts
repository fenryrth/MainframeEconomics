import { fleetPolicy } from '../data/campaign'
import { firstDay } from './calendar'
import { opening } from '../data/freight'
import type { World } from './world'

export function statement(w: World, month: string) {
  let openingCash = opening.nord
  let income = 0
  let wages = 0
  let incoming = 0
  let outgoing = 0
  const entries = []
  for (const e of w.ledger) {
    if (e.type === 'reserve' || (e.from !== 'nord' && e.to !== 'nord')) continue
    const period = e.day.slice(0, 7)
    const amount = e.to === 'nord' ? e.ore : -e.ore
    if (period < month) openingCash += amount
    if (period !== month) continue
    if (amount > 0) incoming += amount
    else outgoing -= amount
    if (e.type === 'settle') income += amount
    if (e.ref.endsWith(':wage')) wages -= amount
    entries.push(e)
  }
  return { month, openingCash, incoming, outgoing, closingCash: openingCash + incoming - outgoing,
    income, wages, contribution: income - wages, entries }
}

function period(month: string) {
  const [year, m] = month.split('-').map(Number)
  return year * 12 + m
}

export function bookValue(cost: number, months: number) {
  const { residual, months: life } = fleetPolicy
  if (months >= life) return residual
  return cost - Math.floor((cost - residual) / life) * Math.max(0, months)
}

// Close the month on the transition into the next month. Values for the
// current period include posted transactions but no future depreciation.
export function accounts(w: World, month: string) {
  const report = statement(w, month)
  const closed = month < w.day.slice(0, 7)
  const vehicles = [{ id: 'truck-01', cost: fleetPolicy.openingValue, month: firstDay.slice(0,7) }]
  for (const bought of w.ledger.filter(e => e.ref.startsWith('buy-truck-') && e.day.slice(0,7) <= month)) {
    vehicles.push({ id: bought.ref.slice(4), cost: bought.ore, month: bought.day.slice(0,7) })
  }
  let depreciation = 0
  let trucks = 0
  let disposal = 0
  for (const asset of vehicles) {
    const age = period(month) - period(asset.month)
    const sale = w.ledger.find(e => e.ref === 'resale-' + asset.id || e.ref === 'liquidate-' + asset.id)
    if (sale && sale.day.slice(0,7) <= month) {
      if (sale.day.startsWith(month)) disposal += sale.ore - bookValue(asset.cost, age)
      continue
    }
    const value = bookValue(asset.cost, age + Number(closed))
    trucks += value
    depreciation += bookValue(asset.cost, age) - value
  }

  const loan = w.market?.loan
  const throughMonth = w.ledger.filter(e => e.day.slice(0, 7) <= month)
  const closure = w.market?.closure
  const ended = closure && closure.day.slice(0,7) <= month
  const due = loan?.plan.filter(i => i.day <= (closure?.day ?? w.day) && i.day.slice(0,7) <= month) ?? []
  const interest = due.filter(i => i.day.startsWith(month)).reduce((s,i) => s + i.interest, 0)
  const principal = throughMonth.reduce((sum,e) =>
    sum + (e.ref === 'truck-loan' ? e.ore : e.ref.endsWith(':principal') ? -e.ore : 0), 0)
  const unpaid = due.reduce((s,i) => s + i.interest, 0) -
    throughMonth.filter(e => e.ref.endsWith(':interest')).reduce((s,e) => s + e.ore, 0)
  const liabilities = ended ? 0 : principal + unpaid
  const assets = report.closingCash + trucks
  return { ...report, closed, depreciation, trucks, interest, assets, liabilities,
    equity: assets - liabilities, disposal, result: report.contribution + disposal - interest - depreciation +
      (closure?.day.startsWith(month) ? closure.bankLoss : 0),
    cashFlow: report.incoming - report.outgoing }
}
