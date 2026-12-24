import { restore, save } from '../sim/save'
import type { World } from '../sim/world'

const key = 'mainframe-economics'

export function loadLocal() {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return { reason: 'No saved session available.' }
    return { world: restore(raw), raw }
  } catch (error) {
    return { reason: error instanceof Error && error.message.startsWith('Unsupported save')
      ? error.message : 'Cannot read saved session.' }
  }
}

export function storeLocal(world: World, previous?: string) {
  const existing = localStorage.getItem(key)
  if (existing !== null && existing !== previous &&
      !window.confirm('Replace the existing saved session?')) return
  const raw = save(world)
  localStorage.setItem(key, raw)
  return raw
}
