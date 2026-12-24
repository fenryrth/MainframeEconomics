import { changeDisplay } from '../app/preferences'
import { showTitle } from './title'
import { release } from '../app/version'

const choices = ['NEW SIMULATION', 'RESUME SESSION', 'WORLD SCENARIOS', 'SYSTEM CONFIGURATION', 'EXIT MAINFRAME']

const logo = `<h1>MAINFRAME<span>ECONOMICS</span></h1>
  <p class="tagline">GLOBAL ECONOMIC SIMULATION</p>`

interface Resume {
  reason?: string
  savedDate?: string
  run?: () => void
}

export function showMenu(root: HTMLElement, start: (scenario: 'campaign' | 'freight') => void, resume: Resume, selected = 0) {
  const reasonFor = (i: number) => i === 1 ? resume.reason : undefined
  root.className = 'menu'
  root.innerHTML = `
    <header>MAINFRAME ECONOMICS ${release}<small>TERMINAL_01</small></header>
    <div class="boot">${['Loading terminal styles', 'Reading release number', 'Building main menu',
      'Connecting keyboard controls', 'Connecting pointer controls']
      .map(line => `<div>${line.padEnd(34, '.')} OK</div>`).join('')}</div>
    <div>${logo}</div>
    <nav aria-label="Main menu">${choices.map((label, i) =>
      `<button aria-disabled="${!!reasonFor(i)}">[${i + 1}] ${label}</button>`).join('')}</nav>
    <dialog aria-labelledby="setting"></dialog>
    <footer><button title="Toggle CRT lines (F2)" aria-label="Toggle CRT lines (F2)">MAINFRAME:&#92;&gt; █</button>
    <small role="status">SYSTEM READY</small></footer>`

  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('nav button'))
  const status = root.querySelector<HTMLElement>('[role=status]')!
  const select = (i: number) => {
    selected = i
    buttons[i].focus()
    status.textContent = reasonFor(i) ?? (i === 1 ? 'SAVED · ' + resume.savedDate : 'SYSTEM READY')
  }

  const dialog = root.querySelector('dialog')!
  function options(scenarios: boolean) {
    dialog.innerHTML = `
      <h2 id="setting">${scenarios ? 'WORLD SCENARIOS' : 'SYSTEM CONFIGURATION'}</h2>
      <button></button><button></button>
      <small role="status"></small>
      <button>[ESC] BACK</button>`
    const [first, second, close] = Array.from(dialog.querySelectorAll('button'))
    const update = () => {
      first.textContent = scenarios ? '[1] CAMPAIGN · 1950–2050' :
        '[1] CRT LINES · ' + (document.body.classList.contains('plain') ? 'OFF' : 'ON')
      second.textContent = scenarios ? '[2] PRACTICE · FIRST FREIGHT' :
        '[2] CURSOR · ' + (document.body.classList.contains('steady') ? 'STEADY' : 'SYSTEM MOTION')
    }
    const change = (name: 'plain' | 'steady') => {
      dialog.querySelector('small')!.textContent = changeDisplay(name)
      update()
    }
    first.onclick = () => scenarios ? start('campaign') : change('plain')
    second.onclick = () => scenarios ? start('freight') : change('steady')
    close.onclick = () => dialog.close()
    dialog.onkeydown = event => {
      event.stopPropagation()
      if (event.key === '1') first.click()
      if (event.key === '2') second.click()
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const entries = [first, second, close]
        entries[(entries.indexOf(document.activeElement as HTMLButtonElement) +
          (event.key === 'ArrowDown' ? 1 : 2)) % 3].focus()
      }
    }
    update()
    dialog.showModal()
  }

  buttons.forEach((button, i) => {
    button.onfocus = () => select(i)
    button.onclick = () => {
      select(i)
      if (i === 0) start('campaign')
      if (i === 1) resume.run?.()
      if (i === 2 || i === 3) options(i === 2)
      if (i === 4) showTitle(root, () => showMenu(root, start, resume, i))
    }
  })
  const crt = root.querySelector<HTMLButtonElement>('footer button')!
  crt.onclick = () => { status.textContent = changeDisplay('plain') }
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
