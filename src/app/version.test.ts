import { expect, test } from 'vitest'
import { release } from './version'

test('shows a version number', () => {
  expect(release).toMatch(/^v\d+\.\d+\.\d+$/)
})
