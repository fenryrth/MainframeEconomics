import { acceptListing } from './exchange'
import { validateShares } from './ownership'
import { purchase, sell } from './fleet'
import { borrow, repayArrears } from './loan'
import { firstDay, lastDay } from './calendar'
import { advanceDay, book } from './freight'
import { newWorld, type World } from './world'

const version = 7

export function save(world: World) {
  return JSON.stringify({ version, world })
}

export function restore(raw: string): World {
  const data = JSON.parse(raw)
  if ((data?.version === 1 || data?.version === 2) && data.world?.scenario === 'freight') data.version = version
  const legacy = [3, 4, 5, 6].includes(data?.version)
  if (legacy) {
    if (data.world?.scenario === 'campaign') {
      if (data.version === 3) data.world.cash.bank = 1_000_000
      const opening = newWorld('campaign')
      if (data.version < 5) {
        data.world.cash.dealer = 500_000
        data.world.trucks.push(opening.trucks[2])
      }
      data.world.market = { books: opening.market!.books, ...data.world.market }
    }
    data.version = version
  }
  if (data?.version !== version) throw Error('Unsupported save version. Use the original game version.')
  const saved: World = data.world
  if (!saved || typeof saved.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(saved.day) ||
      saved.day < firstDay || saved.day > lastDay) throw Error('Invalid save date')

  // Rebuild independently from the player's dated orders. Only return the
  // trusted simulation if all balances, references and pending actions match.
  if (saved.scenario !== 'freight' && saved.scenario !== 'campaign') throw Error('Unknown scenario')
  validateShares(saved)
  const w = newWorld(saved.scenario)
  const orders = [...saved.receipts, ...saved.trips].filter(t => t.company === 'nord')
  const actions = saved.ledger.filter(e => (e.to === 'nord' && e.type === 'reserve') ||
    e.ref.startsWith('shares-') || e.ref === 'truck-loan' || e.ref === 'buy-truck-02' || e.ref.startsWith('resale-') || (e.ref.startsWith('arrears-') && e.ref.endsWith(':principal')))
  let index = 0
  while (true) {
    while (index < actions.length && actions[index].day === w.day) {
      const action = actions[index++]
      if (action.ref === 'truck-loan') borrow(w, 'player', 'nord')
      else if (action.ref.startsWith('shares-')) acceptListing(w, 'player', action.ref)
      else if (action.ref === 'buy-truck-02') purchase(w, 'player', 'nord', 'truck-02')
      else if (action.ref.startsWith('resale-')) sell(w, 'player', 'nord', action.ref.slice(7))
      else if (action.ref.startsWith('arrears-')) repayArrears(w, 'player', 'nord')
      else {
        const order = orders.find(t => t.offerId === action.ref)
        if (!order) throw Error('Missing order')
        book(w, order)
      }
    }
    if (w.day >= saved.day) break
    advanceDay(w)
  }
  if (legacy && w.market) {
    const { books, orders: _old, ...rest } = saved.market!
    saved.market = Object.assign({ books, orders: w.market.orders, trades: [] }, rest)
  }
  if (save(w) !== JSON.stringify(data)) throw Error('Inconsistent saved game')
  return w
}
