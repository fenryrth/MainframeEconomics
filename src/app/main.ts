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

  function render() {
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
    if (event.altKey || event.ctrlKey || event.metaKey ||
        (event.target as HTMLElement).matches('input,textarea,select,[contenteditable]')) return
    const key = event.key
    if (key === 'Escape') back.click()
    else if (key === ' ') {
      if (!event.repeat) pause.click()
    } else if (['+', '-', '−'].includes(key)) {
      const index = speeds.indexOf(clock.speed) + (key === '+' ? 1 : -1)
      if (speeds[index]) change(clock.paused, speeds[index])
    } else return
    event.preventDefault()
  }
  render()
  pause.focus()
}

showMenu(root, start)
