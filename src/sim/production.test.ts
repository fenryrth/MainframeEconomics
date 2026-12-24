import { expect, test } from 'vitest'
import { newWorld } from './world'
import { advanceDay } from './freight'
import { buyGrain, harvest } from './production'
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
