import { firstDay, lastDay } from './calendar'
import { advanceDay, book } from './freight'
import { newWorld, type World } from './world'

const version = 3

export function save(world: World) {
  return JSON.stringify({ version, world })
}

export function restore(raw: string): World {
  const data = JSON.parse(raw)
  if ((data?.version === 1 || data?.version === 2) && data.world?.scenario === 'freight') data.version = version
  if (data?.version !== version) throw Error('Unsupported save version. Use the original game version.')
  const saved: World = data.world
  if (!saved || typeof saved.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(saved.day) ||
      saved.day < firstDay || saved.day > lastDay) throw Error('Invalid save date')

  // Rebuild independently from the player's dated orders. Only return the
  // trusted simulation if all balances, references and pending actions match.
  if (saved.scenario !== 'freight' && saved.scenario !== 'campaign') throw Error('Unknown scenario')
  const w = newWorld(saved.scenario)
  const orders = [...saved.receipts, ...saved.trips].filter(t => t.company === 'nord')
  let index = 0
  while (true) {
    while (index < orders.length && orders[index].departure === w.day) {
      const { actor, company, truckId, offerId } = orders[index++]
      book(w, { actor, company, truckId, offerId })
    }
    if (w.day >= saved.day) break
    advanceDay(w)
  }
  if (save(w) !== JSON.stringify(data)) throw Error('Inconsistent saved game')
  return w
}
