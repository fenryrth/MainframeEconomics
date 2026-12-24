import { restoreDisplay } from './preferences'
import { showTitle } from '../ui/title'
import { report } from '../ui/report'
import { upgrade } from '../data/campaign'
import { portfolio } from '../ui/portfolio'
import { inDefault } from '../sim/loan'
import { showAccounts } from '../ui/accounts'
import { showMarket } from '../ui/market'
import { loadLocal, storeLocal } from './storage'
import { contracts } from '../ui/contracts'
import { advanceDay } from '../sim/freight'
import '../ui/terminal.css'
import { showMenu } from '../ui/menu'
import { newWorld } from '../sim/world'
import { date, money } from '../ui/format'
import { lastDay } from '../sim/calendar'
import { Clock, speeds } from './clock'

const root = document.querySelector('main')!

function menu() {
  const { world, raw, reason } = loadLocal()
  showMenu(root, scenario => start(newWorld(scenario)), world
    ? { savedDate: date(world.day), run: () => start(world, raw) }
    : { reason })
}

function start(world: ReturnType<typeof newWorld>, previousSave?: string) {
  root.className = 'workspace'
  root.innerHTML = `
    <header>
      <time></time>
      <button id="pause" aria-label="Pause or play"></button>
      ${speeds.map(s => `<button data-speed="${s}">[${s}×]</button>`).join('')}
      <span style="margin-left:auto" id="private"></span>
    </header>
    <p><span id="company"></span> <span id="warning" role="alert"></span><small id="news"></small></p>
    <section></section>
    <dialog aria-labelledby="terms"></dialog>
    <footer><button id="back">[ESC] MAIN MENU</button>
      <button id="private-menu">[P] PRIVATE</button>
      <button id="accounts">[A] ACCOUNTS</button>
      <button id="market">[M] MARKET</button>
      <button id="save">[S] SAVE</button><small id="save-status" role="status"></small>
      <span>[SPACE] PAUSE/PLAY</span><span>[±] SPEED</span></footer>`
  const pause = root.querySelector<HTMLButtonElement>('#pause')!
  const back = root.querySelector<HTMLButtonElement>('#back')!
  const controls = root.querySelectorAll<HTMLButtonElement>('[data-speed]')
  const clock = new Clock(() => {
    advanceDay(world)
    return world.day !== lastDay
  })

  let previousOffers: typeof world.offers | undefined
  function render() {
    if (world.day === lastDay) {
      stop()
      report(root, world, () => start(newWorld(world.scenario)), menu, saveGame)
      return
    }
    // Booking and delivery publish new arrays. Clock ticks should preserve keyboard focus.
    if (previousOffers !== world.offers) {
      previousOffers = world.offers
      contracts(root, world, render)
    }
    root.querySelector('time')!.textContent = date(world.day)
    root.querySelector('#private')!.textContent = 'PRIVATE  ' + money(world.cash.player)
    root.querySelector('#company')!.textContent = 'NORD FREIGHT   CASH  ' + money(world.cash.nord)
    const late = world.market?.loan?.plan.filter(i => i.status === 'overdue') ?? []
    const warning = root.querySelector('#warning')!
    const message = world.market?.closure ? 'CLOSED · [A] SETTLEMENT' :
      inDefault(world) ? 'IN LIQUIDATION · NO NEW ORDERS' : late.length ? `! ${late.length} OVERDUE · [A] PAY OR SELL` : ''
    const news = root.querySelector('#news')!
    news.textContent = world.market && !world.market.closure && world.day.slice(0,7) === upgrade.release.slice(0,7)
      ? ' · NEW 15 t TRUCK · [A] DEALER' : ''
    if (warning.textContent !== message) warning.textContent = message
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
  const timer = window.setInterval(() => {
    const before = world.day
    clock.tick()
    if (world.day !== before) render()
  }, 25)
  pause.onclick = () => change(!clock.paused)
  controls.forEach(button => button.onclick = () => change(clock.paused, +button.dataset.speed!))
  const personal = root.querySelector<HTMLButtonElement>('#private-menu')!
  personal.hidden = !world.market
  // Pausing advances the clock. The final report may have replaced the dialog.
  function pauseForDialog() {
    change(true)
    return root.querySelector('dialog')
  }
  personal.onclick = () => {
    const dialog = pauseForDialog()
    if (dialog) portfolio(dialog, world, render)
  }
  const accounts = root.querySelector<HTMLButtonElement>('#accounts')!
  accounts.onclick = () => {
    const dialog = pauseForDialog()
    if (dialog) showAccounts(dialog, world, () => {
      previousOffers = undefined
      render()
    })
  }
  const marketButton = root.querySelector<HTMLButtonElement>("#market")!
  marketButton.hidden = !world.market
  marketButton.onclick = () => showMarket(root.querySelector("dialog")!, world)
  const saveButton = root.querySelector<HTMLButtonElement>('#save')!
  function saveGame() {
    try {
      const raw = storeLocal(world, previousSave)
      if (raw) previousSave = raw
      return raw ? 'SAVED · ' + date(world.day) : 'SAVE CANCELLED'
    } catch {
      return 'SAVE FAILED'
    }
  }
  saveButton.onclick = () => { root.querySelector('#save-status')!.textContent = saveGame() }
  function stop() {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', visibility)
  }
  back.onclick = () => {
    stop()
    menu()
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
    else if (key.toLowerCase() === 'm' && world.market) marketButton.click()
    else if (key.toLowerCase() === 'p' && world.market) personal.click()
    else if (key.toLowerCase() === 'a') accounts.click()
    else if (key.toLowerCase() === 's') saveButton.click()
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
  if (world.day === lastDay) return
  const initial = root.querySelector<HTMLButtonElement>('tbody button:enabled')
  if (initial) initial.focus()
  else pause.focus()
}

restoreDisplay()
showTitle(root, menu)

// A click on empty space (including the second half of a double click after
// closing a dialog) leaves focus on the document, outside the terminal.
document.addEventListener('keydown', event => {
  if (event.target === document.body) root.onkeydown?.call(root, event)
})
