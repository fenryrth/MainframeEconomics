import { expect, test } from 'vitest'
import { newWorld } from './world'
import { advanceDay, book } from './freight'
import { buyGrain, harvest, processGrain } from './production'
import { restore, save } from './save'

test('one paid harvest per interval and transfer of title at the farm', () => {
  const w = newWorld('campaign')
  advanceDay(w)
  expect(restore(save(w))).toEqual(w)
  expect(w.cash.farm).toBe(82000)
  expect(buyGrain(w, 'odense')).toMatchObject({ owner: 'odense', location: 'aarhus', kg: 10000 })
  expect(w.cash.farm).toBe(102000)
  expect(w.cash.odense).toBe(380000)
  expect(harvest(w)).toBeUndefined()
  advanceDay(w)
  advanceDay(w)
  expect(w.lots).toHaveLength(3)
  advanceDay(w)
  expect(w.lots).toHaveLength(4)
  expect(w.market!.goods.map(g => g.type)).toEqual(['harvest','purchase','harvest'])
})

test('no free grain or free transfer', () => {
  const w = newWorld('campaign')
  w.cash.farm = 0
  expect(harvest(w)).toBeUndefined()
  expect(w.lots).toHaveLength(2)
  w.cash.farm = 18000
  harvest(w)
  w.cash.odense = 0
  expect(buyGrain(w, 'odense')).toBeUndefined()
  expect(w.lots.at(-1)?.owner).toBe('farm')
})

test('one full paid cycle reconciles money, grain and flour', () => {
  const w = newWorld('campaign')
  harvest(w)
  const grain = buyGrain(w, 'odense')!
  w.offers[0].lotId = grain.id
  book(w, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: 'offer-odense' })
  advanceDay(w)
  expect(w.market!.goods.map(g => g.type)).toEqual(['harvest','purchase'])
  advanceDay(w)
  expect(w.market!.goods.map(g => g.type)).toEqual(['harvest','purchase','mill','sale','consume'])
  expect(w.lots).toEqual(newWorld().lots)
  expect(w.cash).toEqual({ player: 500000, bank: 1000000, dealer: 500000, west: 200000, farm: 102000, households: 470000,
    nord: 223000, odense: 405000, aalborg: 400000 })
})

test('milling requires delivery and wages, unsold flour stays in stock', () => {
  const w = newWorld('campaign')
  processGrain(w, 'odense')
  expect(w.ledger).toHaveLength(0)
  w.lots[0].location = 'odense'
  w.cash.odense = 0
  processGrain(w, 'odense')
  expect(w.lots[0].product).toBe('grain')
  w.cash.odense = 5000
  w.cash.households = 0
  processGrain(w, 'odense')
  expect(w.lots[0]).toMatchObject({ product: 'flour', owner: 'odense', kg: 10000 })
  expect(w.market!.goods.map(g => g.type)).toEqual(['mill'])
})
