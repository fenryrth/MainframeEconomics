import type { Rule } from './dispatch'
import type { Decision } from './dividends'
import { updateExchange, type Listing, type Trade } from './exchange'
import { registers, validateShares } from './ownership'
import type { Closure } from './insolvency'
import type { Loan } from './loan'
import { capital, upgrade } from '../data/campaign'
import type { GoodsEntry } from './production'
import type { Receipt, Trip } from './freight'
import { initialOffers } from './offers'
import type { Entry } from './ledger'
import { opening } from '../data/freight'
import { firstDay } from './calendar'

export type Actor = keyof typeof opening | keyof typeof capital
export type Mill = 'odense' | 'aalborg'

export interface Lot {
  id: string
  owner: Actor
  location: string
  product: 'grain' | 'flour'
  basis?: number
  kg: number
}

export function newWorld(scenario: 'freight' | 'campaign' = 'freight', seed = 1950) {
  const lots: Lot[] = (['odense', 'aalborg'] as const).map(owner => ({
    id: 'grain-' + owner, owner, location: 'aarhus', product: 'grain', kg: 10_000,
  }))
  const truck = { id: 'truck-01', owner: 'nord', location: 'aarhus', capacityKg: 10_000, busy: false }
  const world = {
    day: firstDay,
    scenario,
    seed,
    randomPosition: 0,
    nextId: 1,
    rules: [] as Rule[],
    cash: { ...opening, ...(scenario === 'campaign' ? capital : {}) },
    market: scenario === 'campaign' ? {
      books: registers(),
      costs: {
        odense: { revenue: 0, inventory: 0, expenses: 0, dividends: 0 },
        aalborg: { revenue: 0, inventory: 0, expenses: 0, dividends: 0 },
      },
      orders: [] as Listing[],
      trades: [] as Trade[],
      decisions: [] as (Decision | { day: string, position: number, issuer: Mill, limit: number })[],
      closure: undefined as Closure | undefined, loan: undefined as Loan | undefined, westShares: { households: 100 }, nextHarvest: '1950-01-0' + (1 + seed % 3), goods: [] as GoodsEntry[] } : undefined,
    holds: [] as Entry[],
    ledger: [] as Entry[],
    nordShares: { player: 100 },
    trucks: scenario === 'campaign' ? [truck, { ...truck, id: 'west-01', owner: 'west' },
      { ...truck, id: 'truck-02', owner: 'dealer' },
      { ...truck, id: upgrade.id, owner: 'dealer', capacityKg: upgrade.capacityKg }] : [truck],
    lots,
    offers: initialOffers(scenario === 'campaign'),
    trips: [] as Trip[],
    receipts: [] as Receipt[],
  }
  validateShares(world)
  updateExchange(world)
  return world
}

export type World = ReturnType<typeof newWorld>
