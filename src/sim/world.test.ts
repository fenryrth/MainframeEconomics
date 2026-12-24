import { expect, test } from 'vitest'
import { newWorld } from './world'

test('fresh independent worlds with the documented opening balances', () => {
  const world = newWorld()
  const other = newWorld()
  expect(world).toEqual(other)
  expect(Object.values(world.cash).reduce((a,b) => a+b)).toBe(2_000_000)
  expect(world.nordShares).toEqual({ player: 100 })
  expect(world.trucks).toHaveLength(1)
  expect(world.trucks[0]).toMatchObject({ busy: false, location: 'aarhus', capacityKg: 10_000 })
  expect(world.lots.map(lot => [lot.owner, lot.kg])).toEqual([['odense', 10000], ['aalborg', 10000]])
  world.lots[0].kg--
  world.cash.player--
  world.trucks[0].busy = true
  world.nordShares.player--
  expect(other).toEqual(newWorld())
})
