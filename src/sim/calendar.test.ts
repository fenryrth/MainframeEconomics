import { expect, test } from 'vitest'
import { firstDay, lastDay, nextDay } from './calendar'

test.each([
  ['1950-12-31', '1951-01-01'],
  ['1950-02-28', '1950-03-01'],
  ['2000-02-28', '2000-02-29'],
  ['2000-02-29', '2000-03-01'],
  ['2050-12-30', lastDay],
  [lastDay, lastDay],
])('%s advances to %s', (day, target) => expect(nextDay(day)).toBe(target))

test('independent runs have identical dates across the entire campaign', () => {
  function run() {
    const days = [firstDay]
    for (let i = 1; i < 101 * 365 + 25; i++) days.push(nextDay(days[i - 1]))
    return days
  }
  const days = run()
  expect(days.at(-1)).toBe(lastDay)
  expect(new Set(days).size).toBe(days.length)
  expect(days).toEqual(run())
})
