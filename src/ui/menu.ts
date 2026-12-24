import { release } from '../app/version'

const choices = [
  ['NEW SIMULATION'],
  ['RESUME SESSION', 'No saved session available.'],
  ['WORLD SCENARIOS', 'Additional scenarios are not available yet.'],
  ['SYSTEM CONFIGURATION', 'Configuration is not available yet. F2 toggles CRT lines.'],
  ['EXIT MAINFRAME'],
]

const logo = `<h1>MAINFRAME<span>ECONOMICS</span></h1>
  <p class="tagline">GLOBAL ECONOMIC SIMULATION</p>`

interface Resume {
  reason?: string
  savedDate?: string
  run?: () => void
}

export function showMenu(root: HTMLElement, start: () => void, resume: Resume, selected = 0) {
  const reasonFor = (i: number) => i === 1 ? resume.reason : choices[i][1]
  root.className = 'menu'
  root.innerHTML = `
    <header>MAINFRAME ECONOMICS ${release}<small>TERMINAL_01</small></header>
    <div class="boot">${['Loading terminal styles', 'Reading release number', 'Building main menu',
      'Connecting keyboard controls', 'Connecting pointer controls']
      .map(line => `<div>${line.padEnd(34, '.')} OK</div>`).join('')}</div>
    <div>${logo}</div>
    <nav aria-label="Main menu">${choices.map(([label], i) =>
      `<button aria-disabled="${!!reasonFor(i)}">[${i + 1}] ${label}</button>`).join('')}</nav>
    <footer><button title="Toggle CRT lines (F2)" aria-label="Toggle CRT lines (F2)">MAINFRAME:&#92;&gt; █</button>
    <small role="status">SYSTEM READY</small></footer>`

  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('nav button'))
  const status = root.querySelector<HTMLElement>('[role=status]')!
  const select = (i: number) => {
    selected = i
    buttons[i].focus()
    status.textContent = reasonFor(i) ?? (i === 1 ? 'SAVED · ' + resume.savedDate : 'SYSTEM READY')
  }

  buttons.forEach((button, i) => {
    button.onfocus = () => select(i)
    button.onclick = () => {
      select(i)
      if (i === 0) start()
      if (i === 1) resume.run?.()
      if (i === 4) {
        root.className = 'title'
        root.innerHTML = `${logo}<button>ENTER MAINFRAME</button>`
        const enter = root.querySelector('button')!
        enter.onclick = () => showMenu(root, start, resume, i)
        enter.focus()
        root.onkeydown = event => {
          if (event.key === 'Escape') enter.click()
        }
      }
    }
  })
  const crt = root.querySelector<HTMLButtonElement>('footer button')!
  crt.onclick = () => document.body.classList.toggle('plain')
  root.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const key = event.key
    if (/^[1-5]$/.test(key)) buttons[Number(key) - 1].click()
    else if (key === 'F2') crt.click()
    else if (key === 'Escape') select(0)
    else if (key === 'ArrowDown' || key === 'ArrowUp') {
      select((selected + (key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length)
    } else return
    event.preventDefault()
  }
  select(selected)
}
