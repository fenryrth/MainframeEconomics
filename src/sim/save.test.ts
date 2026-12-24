import { expect, test } from 'vitest'
import { newWorld } from './world'
import { book, advanceDay } from './freight'
import { restore, save } from './save'

function dayTwo() {
  const world = newWorld()
  book(world, { actor: 'player', company: 'nord', truckId: 'truck-01', offerId: 'offer-odense' })
  advanceDay(world)
  return world
}

test('saving in transit preserves all results through day four', () => {
  const world = dayTwo()
  const loaded = restore(save(world))
  for (const w of [loaded, world]) {
    advanceDay(w)
    advanceDay(w)
  }
  expect(loaded).toEqual(world)
  expect(loaded.day).toBe('1950-01-04')
  expect(restore(save(loaded))).toEqual(world)
})

test('incompatible and inconsistent saves never replace the active game', () => {
  let world = dayTwo()
  const before = save(world)
  for (const raw of ['{', before.replace('"version":8', '"version":42'),
    save({ ...world, trucks: [] }), save({ ...world, holds: [] }),
    save({ ...world, cash: { ...world.cash, player: 999 } })]) {
    expect(() => { world = restore(raw) }).toThrow()
    expect(save(world)).toBe(before)
  }
})
