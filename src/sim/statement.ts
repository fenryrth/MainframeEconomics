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
