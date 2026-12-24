import { contracts } from '../ui/contracts'
import { advanceDay } from '../sim/freight'
import '../ui/terminal.css'
import { showMenu } from '../ui/menu'
import { newWorld } from '../sim/world'
import { date, money } from '../ui/format'
import { lastDay } from '../sim/calendar'
import { Clock, speeds } from './clock'

const root = document.querySelector('main')!

function start() {
  const world = newWorld()
  root.className = 'workspace'
  root.innerHTML = `
    <header>
      <time></time>
      <button id="pause" aria-label="Pause or play"></button>
      ${speeds.map(s => `<button data-speed="${s}">[${s}×]</button>`).join('')}
      <span style="margin-left:auto" id="private"></span>
    </header>
    <p id="company"></p>
    <section></section>
    <dialog aria-labelledby="terms"></dialog>
    <footer><button id="back">[ESC] MAIN MENU</button>
      <span>[SPACE] PAUSE/PLAY</span><span>[±] SPEED</span></footer>`
  const pause = root.querySelector<HTMLButtonElement>('#pause')!
  const back = root.querySelector<HTMLButtonElement>('#back')!
  const controls = root.querySelectorAll<HTMLButtonElement>('[data-speed]')
  const clock = new Clock(() => {
    advanceDay(world)
    render()
    return world.day !== lastDay
  })

  let previousOffers: typeof world.offers | undefined
  function render() {
    // Booking and delivery publish new arrays. Clock ticks should preserve keyboard focus.
    if (previousOffers !== world.offers) {
      previousOffers = world.offers
      contracts(root, world, render)
    }
    root.querySelector('time')!.textContent = date(world.day)
    root.querySelector('#private')!.textContent = 'PRIVATE  ' + money(world.cash.player)
    root.querySelector('#company')!.textContent = 'NORD FREIGHT   CASH  ' + money(world.cash.nord)
    pause.textContent = world.day === lastDay ? 'END OF 2050' : clock.paused ? '|| PAUSED' : '> RUNNING'
    pause.disabled = world.day === lastDay
    controls.forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.speed! === clock.speed)))
  }
  function change(paused: boolean, speed = clock.speed) {
    clock.update(paused, speed, document.hidden)
    render()
  }
  const visibility = () => change(clock.paused)
  document.addEventListener('visibilitychange', visibility)
  const timer = window.setInterval(() => clock.tick(), 25)
  pause.onclick = () => change(!clock.paused)
  controls.forEach(button => button.onclick = () => change(clock.paused, +button.dataset.speed!))
  back.onclick = () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', visibility)
    showMenu(root, start)
  }
  root.onkeydown = event => {
    if (event.repeat && event.key === 'Enter') {
      event.preventDefault()
      return
    }
    if (root.querySelector('dialog[open]')) return
    if (event.altKey || event.ctrlKey || event.metaKey ||
        (event.target as HTMLElement).matches('input,textarea,select,[contenteditable]')) return
    const key = event.key
    if (/^[1-9]$/.test(key)) root.querySelectorAll<HTMLButtonElement>('tbody button')[+key - 1]?.click()
    else if (key === 'Escape') back.click()
    else if (key === ' ') {
      if (!event.repeat) pause.click()
    } else if (['+', '-', '−'].includes(key)) {
      const index = speeds.indexOf(clock.speed) + (key === '+' ? 1 : -1)
      if (speeds[index]) change(clock.paused, speeds[index])
    } else return
    event.preventDefault()
  }
  render()
  root.querySelector<HTMLButtonElement>('tbody button')?.focus()
}

showMenu(root, start)

// A click on empty space (including the second half of a double click after
// closing a dialog) leaves focus on the document, outside the terminal.
document.addEventListener('keydown', event => {
  if (event.target === document.body) root.onkeydown?.call(root, event)
})
