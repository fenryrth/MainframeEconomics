const key = 'mainframe-economics.display'

export function restoreDisplay() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    document.body.classList.toggle('plain', saved.lines === false)
    document.body.classList.toggle('steady', saved.blink === false)
  } catch {
    // Default display settings still work when storage is unavailable.
  }
}

export function changeDisplay(name: 'plain' | 'steady') {
  const classes = document.body.classList
  classes.toggle(name)
  try {
    localStorage.setItem(key, JSON.stringify({
      lines: !classes.contains('plain'), blink: !classes.contains('steady'),
    }))
    return 'DISPLAY SAVED'
  } catch {
    return 'DISPLAY CHANGED · NOT SAVED'
  }
}
