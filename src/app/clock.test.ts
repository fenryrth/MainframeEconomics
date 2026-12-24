import { expect, test } from 'vitest'
import { firstDay, nextDay } from '../sim/calendar'
import { Clock } from './clock'

function fixture() {
  let time = 0
  let day = firstDay
  const clock = new Clock(() => {
    day = nextDay(day)
    return true
  }, () => time)
  return { clock, wait(ms: number) {
    time += ms
    clock.tick()
    return day
  } }
}

test.each([1, 4, 16])('%i× changes only the elapsed real time', speed => {
  const { clock, wait } = fixture()
  expect(wait(5000)).toBe(firstDay)
  clock.update(false, speed)
  expect(wait(8000 / speed)).toBe('1950-01-05')
})

test('paused and hidden intervals never count, partial days survive speed changes', () => {
  const { clock, wait } = fixture()
  clock.update(false)
  wait(1000)
  clock.update(true)
  wait(9000)
  clock.update(false, 4, true)
  wait(9000)
  clock.update(false, 4, false)
  expect(wait(249)).toBe(firstDay)
  expect(wait(1)).toBe('1950-01-02')
})
