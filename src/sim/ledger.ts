import type { Actor, World } from './world'

interface Transfer {
  ref: string
  from: Actor
  to: Actor
  ore: number
}

export interface Entry extends Transfer {
  day: string
  type: 'payment' | 'reserve' | 'settle'
}

export function available(w: World, actor: Actor) {
  const balance = w.cash[actor]
  if (balance === undefined) throw Error('Unknown account')
  const unlocked = (w.market?.orders ?? []).reduce((n,o) =>
    o.owner === actor && o.side === 'bid' ? n - o.price * o.count : n, balance)
  return w.holds.reduce((sum, h) => h.from === actor ? sum - h.ore : sum, unlocked)
}

// The journal is append-only. A new journal (including a restored one) builds
// its own reference index. The index never participates in saved state.
const indexes = new WeakMap<Entry[], { size: number, refs: Set<string> }>()

export function recorded(w: World, ref: string) {
  let index = indexes.get(w.ledger)
  if (!index || index.size > w.ledger.length) {
    index = { size: 0, refs: new Set<string>() }
    indexes.set(w.ledger, index)
  }
  while (index.size < w.ledger.length) index.refs.add(w.ledger[index.size++].ref)
  return index.refs.has(ref)
}

export function validate(w: World, t: Transfer) {
  if (!t.ref || recorded(w, t.ref)) throw Error('Duplicate or missing reference')
  if (t.from === t.to || !Object.hasOwn(w.cash, t.from) || !Object.hasOwn(w.cash, t.to)) {
    throw Error('Invalid accounts')
  }
  if (!Number.isSafeInteger(t.ore) || t.ore <= 0) throw Error('Invalid amount')
  if (!Number.isSafeInteger(w.cash[t.to]! + t.ore)) throw Error('Balance overflow')
  if (available(w, t.from) < t.ore) throw Error('Insufficient funds')
}

export function reserve(w: World, transfer: Transfer) {
  validate(w, transfer)
  const entry: Entry = { ...transfer, day: w.day, type: 'reserve' }
  w.holds.push({ ...entry })
  w.ledger.push(entry)
}

function move(w: World, t: Transfer, type: 'payment' | 'settle') {
  const credit = w.cash[t.to]! + t.ore
  if (!Number.isSafeInteger(credit)) throw Error('Balance overflow')
  w.cash[t.from] = w.cash[t.from]! - t.ore
  w.cash[t.to] = credit
  w.ledger.push({ ...t, type, day: w.day })
}

export function pay(w: World, transfer: Transfer) {
  validate(w, transfer)
  move(w, transfer, 'payment')
}

export function settle(w: World, ref: string) {
  const index = w.holds.findIndex(h => h.ref === ref)
  if (index < 0) throw Error('No active reservation')
  move(w, w.holds[index], 'settle')
  w.holds.splice(index, 1)
}
