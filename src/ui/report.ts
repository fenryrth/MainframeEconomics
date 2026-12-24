import type { World } from '../sim/world'
import { accounts } from '../sim/statement'
import { wealth } from '../sim/wealth'
import { date, money } from './format'

export function report(root: HTMLElement, w: World, again: () => void, menu: () => void,
                       save: () => string) {
  const values = wealth(w)
  const debt = accounts(w, w.day.slice(0,7)).liabilities
  const receipts = w.receipts.filter(r => r.company === 'nord')
  const trades = w.market?.trades ?? []
  const income = w.ledger.filter(e => e.to === 'player' &&
    (e.ref.startsWith('div-') || e.ref.startsWith('owner-income-'))).reduce((sum,e) => sum + e.ore, 0)
  const events = [
    { day: '1950-01-01', label: 'NORD FREIGHT · OPENING' },
    ...[receipts[0], receipts.at(-1)].filter((r,i) => r && (!i || receipts.length > 1))
      .map((r,i) => ({ day: r!.arrival, label: (i ? 'LAST' : 'FIRST') + ' DELIVERY · ' + r!.mill.toUpperCase() })),
    ...w.ledger.filter(e => e.ref === 'truck-loan' || e.ref.startsWith('buy-truck-') || e.ref.startsWith('resale-'))
      .map(e => ({ day: e.day, label: e.ref.toUpperCase() + ' · ' + money(e.ore) })),
    ...(trades.length ? [{ day: trades[0].day, label: 'FIRST SHARE TRADE · ' + trades[0].mill.toUpperCase() }] : []),
    ...(w.market?.closure ? [{ day: w.market.closure.day, label: 'NORD FREIGHT CLOSED' }] : []),
  ].sort((a,b) => a.day.localeCompare(b.day))

  root.className = 'workspace report'
  root.innerHTML = `
    <header>MAINFRAME ECONOMICS · FINAL REPORT <time>${date(w.day)}</time></header>
    <p>PRIVATE NET WORTH · <strong>${money(values.total)}</strong></p>
    <section>
      <div class="columns"><div>
        <h3>PRIVATE ASSETS</h3><dl>
        <dt>CASH</dt><dd>${money(w.cash.player)}</dd>
        <dt>NORD · ${w.nordShares.player}% · BOOK</dt><dd>${money(values.nord)}</dd>
        ${values.stakes.map(s => `<dt>${s.mill.toUpperCase()} · ${w.market!.books[s.mill].holders.player ?? 0}%</dt>
          <dd>${money(s.value)}</dd>`).join('')}</dl>
        ${values.stakes.map(s => `<div class="hint">${s.mill.toUpperCase()} · ${s.day ? 'TRADE ' + date(s.day) : 'BOOK ESTIMATE'}</div>`).join('')}
      </div><div>
        <h3>1950–2050</h3><dl>
        <dt>DIVIDENDS RECEIVED</dt><dd>${money(income)}</dd>
        <dt>NORD DEBT</dt><dd>${money(debt)}</dd>
        <dt>NORD DELIVERIES</dt><dd>${receipts.length}</dd>
        <dt>SHARE TRADES</dt><dd>${trades.length}</dd>
        </dl></div></div>
      <h3>TIMELINE</h3>
      ${events.map(e => `<div>${date(e.day)} · ${e.label}</div>`).join('')}
      <p role="status"></p>
    </section>
    <footer><button id="restart">[1] NEW SIMULATION</button>
    <button id="save">[S] SAVE REPORT</button><button id="back">[ESC] MAIN MENU</button></footer>`
  const restart = root.querySelector<HTMLButtonElement>('#restart')!
  const saveButton = root.querySelector<HTMLButtonElement>('#save')!
  restart.onclick = again
  saveButton.onclick = () => { root.querySelector('[role=status]')!.textContent = save() }
  root.querySelector<HTMLButtonElement>('#back')!.onclick = menu
  root.onkeydown = event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
    if (event.key === 'Escape') menu()
    if (event.key === '1') again()
    if (event.key.toLowerCase() === 's') saveButton.click()
  }
  saveButton.focus()
}
