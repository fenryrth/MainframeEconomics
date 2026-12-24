import type { Actor, Mill, World } from './world'

export const mills: Mill[] = ['odense', 'aalborg']

export interface Register {
  issued: number
  holders: Partial<Record<Actor, number>>
}

export function registers(): Record<Mill, Register> {
  return {
    odense: { issued: 100, holders: { households: 60, farm: 40 } },
    aalborg: { issued: 100, holders: { households: 60, dealer: 40 } },
  }
}

export function validateShares(w: World) {
  if (!w.market) return
  for (const mill of mills) {
    const { issued, holders } = w.market.books[mill]
    let total = 0
    for (const [owner, shares] of Object.entries(holders)) {
      if (!Object.hasOwn(w.cash, owner) || !Number.isSafeInteger(shares) || shares < 0) {
        throw Error('Invalid shareholding')
      }
      total += shares
    }
    if (issued !== 100 || total !== issued) throw Error('Shares do not reconcile')
  }
}

export function controls(register: Register, actor: Actor) {
  return (register.holders[actor] ?? 0) * 2 > register.issued
}

export function millAccounts(w: World, mill: Mill) {
  const payments = w.ledger.filter(e => e.from === mill && e.type !== 'reserve')
  const cost = new Map(payments.map(e => [e.ref, e.ore]))
  let inventory = 0
  let expenses = 0
  // Opening grain has no recorded purchase price. Capitalise grain, freight
  // and milling by lot until the flour is sold.
  for (const offer of w.offers.filter(o => o.mill === mill)) {
    const id = offer.lotId
    const basis = (cost.get('buy-' + id) ?? 0) + (cost.get(offer.id) ?? 0) + (cost.get('mill-' + id) ?? 0)
    if (w.lots.some(l => l.id === id)) inventory += basis
    else expenses += basis
  }
  const revenue = w.ledger.filter(e => e.to === mill && e.ref.startsWith('sale-'))
    .reduce((n,e) => n + e.ore, 0)
  return { revenue, expenses, inventory, profit: revenue - expenses }
}
