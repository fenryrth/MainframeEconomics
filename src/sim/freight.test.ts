import { expect, test } from 'vitest'
import { book, type Order } from './freight'
import { available } from './ledger'
import { newWorld, type World } from './world'

const order: Order = { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: 'offer-odense' }

function reject(w: World, patch: Partial<Order> = {}) {
  const before = structuredClone(w)
  expect(() => book(w, { ...order, ...patch })).toThrow()
  expect(w).toEqual(before)
}

test('departure pays the driver, locks cargo, reserves freight and blocks both orders', () => {
  const w = newWorld()
  book(w, order)
  expect(w.cash).toEqual({ player: 500000, nord: 188000, households: 512000, odense: 400000, aalborg: 400000 })
  expect(available(w, 'odense')).toBe(365000)
  expect(w.trucks[0].busy).toBe(true)
  expect(w.lots[0]).toMatchObject({ location: order.truckId, owner: 'odense' })
  expect(w.trips[0].arrival).toBe('1950-01-03')
  reject(w)
  reject(w, { offerId: 'offer-aalborg' })
  w.trucks.push({ ...newWorld().trucks[0], id: 'spare' })
  w.offers.push({ ...w.offers[0], id: 'other', status: 'open' })
  reject(w, { truckId: 'spare', offerId: 'other' })
})

test('authority, location, balance and campaign failures are atomic', () => {
  reject(newWorld(), { actor: 'households' })
  reject(newWorld(), { company: 'odense' })
  const invalid: ((w: World) => void)[] = [
    w => w.nordShares.player = 0, w => w.cash.nord = 11999, w => w.cash.odense = 34999,
    w => w.lots[0].kg--, w => w.lots[0].owner = 'player', w => w.lots[0].location = 'odense',
    w => w.trucks[0].location = 'aalborg', w => w.trucks[0].owner = 'player',
    w => w.day = '2050-12-30',
  ]
  for (const change of invalid) {
    const w = newWorld()
    change(w)
    reject(w)
  }
})
