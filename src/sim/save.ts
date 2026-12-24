import { configure } from './dispatch'
import { declare } from './dividends'
import { acceptListing } from './exchange'
import { setLimit, validateShares } from './ownership'
import { purchase, sell } from './fleet'
import { borrow, repayArrears } from './loan'
import { firstDay, lastDay } from './calendar'
import { advanceDay, book } from './freight'
import { newWorld, type World } from './world'

const version = 9

function commands(saved: World) {
  const orders = [...saved.receipts, ...saved.trips].filter(t => t.company === 'nord' && !t.automatic)
  const manual = new Set(orders.map(t => t.offerId))
  const actions = saved.ledger.filter(e => (e.to === 'nord' && e.type === 'reserve' && manual.has(e.ref)) ||
    e.ref.startsWith('shares-') || e.ref === 'truck-loan' || e.ref.startsWith('buy-truck-') ||
    e.ref.startsWith('resale-') || (e.ref.startsWith('arrears-') && e.ref.endsWith(':principal')))
  return { orders, actions }
}

export function save(world: World) {
  // Rebuild automatic entries during replay instead of filling browser storage.
  const snapshot = { ...world, ledger: commands(world).actions,
    receipts: world.receipts.filter(r => r.company === 'nord' && !r.automatic),
    market: world.market && { ...world.market, goods: [] } }
  return JSON.stringify({ version, world: snapshot })
}

export function restore(raw: string): World {
  const data = JSON.parse(raw)
  if ([1,2,3,4,5,6,7,8].includes(data?.version) && data.world?.scenario === 'freight') {
    const { nextId, ...old } = data.world
    data.world = JSON.parse(save({ ...newWorld(), ...old, nextId })).world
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
  if (!Number.isSafeInteger(saved.seed) || saved.seed < 0) throw Error('Invalid seed')
  const w = newWorld(saved.scenario, saved.seed)
  const { orders, actions } = commands(saved)
  const decisions = [...(saved.market?.decisions ?? []), ...saved.rules]
    .sort((a,b) => a.day.localeCompare(b.day) || a.position - b.position)
  let pending = 0
  function replayDecisions() {
    while (pending < decisions.length && decisions[pending].day === w.day &&
           decisions[pending].position === w.ledger.length) {
      const d = decisions[pending++]
      if ('minimum' in d) configure(w, 'player', d.truckId, d.minimum, d.consume)
      else if ('limit' in d) setLimit(w, 'player', d.issuer, d.limit)
      else declare(w, 'player', d.issuer, d.perShare)
    }
  }
  let index = 0
  while (true) {
    while (index < actions.length && actions[index].day === w.day) {
      replayDecisions()
      const action = actions[index++]
      if (action.ref === 'truck-loan') borrow(w, 'player', 'nord')
      else if (action.ref.startsWith('shares-')) acceptListing(w, 'player', action.ref)
      else if (action.ref.startsWith('buy-truck-')) purchase(w, 'player', 'nord', action.ref.slice(4))
      else if (action.ref.startsWith('resale-')) sell(w, 'player', 'nord', action.ref.slice(7))
      else if (action.ref.startsWith('arrears-')) repayArrears(w, 'player', 'nord')
      else {
        const order = orders.find(t => t.offerId === action.ref)
        if (!order) throw Error('Missing order')
        book(w, order)
      }
    }
    replayDecisions()
    if (w.day >= saved.day) break
    advanceDay(w)
  }
  if (save(w) !== JSON.stringify(data)) throw Error('Inconsistent saved game')
  return w
}
