import { lastDay, nextDay } from './calendar'
import { available, pay } from './ledger'
import { investorPrice, millAccounts, mills, validateShares } from './ownership'
import type { Actor, Mill, World } from './world'

export interface Listing {
  id: string
  mill: Mill
  owner: Actor
  side: 'bid' | 'ask'
  expires: string
  count: number
  price: number
}

export function freeShares(w: World, mill: Mill, actor: Actor) {
  const market = w.market!
  const owned = market.books[mill].holders[actor] ?? 0
  return market.orders.reduce((n, o) => o.side === 'ask' && o.owner === actor && o.mill === mill
    ? n - o.count : n, owned)
}

export function post(w: World, o: Listing) {
  const market = w.market
  const total = o.count * o.price
  if (!market || !o.id || market.orders.some(x => x.id === o.id) || o.expires <= w.day ||
      !Number.isSafeInteger(o.count) || o.count <= 0 || !Number.isSafeInteger(o.price) ||
      o.price <= 0 || !Number.isSafeInteger(total)) throw Error('Invalid order')
  if (o.side === 'ask' ? freeShares(w, o.mill, o.owner) < o.count : available(w, o.owner) < total) {
    throw Error('Insufficient shares or funds')
  }
  market.orders.push({ ...o })
}

export function updateExchange(w: World) {
  const market = w.market
  if (!market) return
  market.orders = market.orders.filter(o => o.expires > w.day)
  if (w.day === lastDay) return
  for (const mill of mills) {
    const owner = 'households'
    const price = investorPrice(millAccounts(w, mill).profit, available(w, mill), 0)
    const count = 10
    for (const side of ['ask', 'bid'] as const) {
      if (market.orders.some(o => o.mill === mill && o.side === side)) continue
      if (side === 'ask' && freeShares(w, mill, owner) < count) continue
      if (side === 'bid' && (freeShares(w, mill, 'player') < count || available(w, owner) < price * count)) continue
      let expires = w.day
      for (let i = 0; i < 7; i++) expires = nextDay(expires)
      post(w, { id: `shares-${mill}-${side}-${w.day}`, mill, owner, side, expires, count, price })
    }
  }
}

export interface Trade extends Listing {
  day: string
  buyer: Actor
  seller: Actor
}

export function acceptListing(w: World, actor: Actor, id: string) {
  const draft = structuredClone(w)
  const market = draft.market
  const order = market?.orders.find(o => o.id === id)
  if (actor !== 'player' || !market || !order || order.expires <= w.day || order.owner === actor) {
    throw Error('Order unavailable')
  }
  const buying = order.side === 'ask'
  const buyer = buying ? actor : order.owner
  const seller = buying ? order.owner : actor
  market.orders = market.orders.filter(o => o.id !== id)
  if (freeShares(draft, order.mill, seller) < order.count) throw Error('Insufficient shares')
  pay(draft, { from: buyer, to: seller, ore: order.price * order.count, ref: id })
  const holders = market.books[order.mill].holders
  holders[seller] = holders[seller]! - order.count
  holders[buyer] = (holders[buyer] ?? 0) + order.count
  validateShares(draft)
  market.trades.push({ ...order, day: w.day, buyer, seller })
  Object.assign(w, draft)
}
