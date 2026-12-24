import { truckLoan } from '../data/campaign'
import { borrow, schedule } from '../sim/loan'
import { firstDay } from '../sim/calendar'
import { statement } from '../sim/statement'
import type { World } from '../sim/world'
import { date, money } from './format'

export function showAccounts(dialog: HTMLDialogElement, w: World, refresh: () => void) {
  const current = w.day.slice(0, 7)
  let month = current
  dialog.className = 'market'
  function render() {
    const report = statement(w, month)
    dialog.innerHTML = `
      <h2 id="terms">NORD FREIGHT · ACCOUNTS · ${month}</h2>
      <button id="prev" ${month === firstDay.slice(0,7) ? 'disabled' : ''}>[←] PREV</button>
      <button id="next" ${month === current ? 'disabled' : ''}>[→] NEXT</button>
      <dl>
        <dt>OPENING CASH</dt><dd>${money(report.openingCash)}</dd>
        <dt>IN</dt><dd>${money(report.incoming)}</dd>
        <dt>OUT</dt><dd>${money(report.outgoing)}</dd>
        <dt>CLOSING CASH</dt><dd>${money(report.closingCash)}</dd>
      </dl>
      <dl>
        <dt>FREIGHT INCOME</dt><dd>${money(report.income)}</dd>
        <dt>WAGES</dt><dd>${money(report.wages)}</dd>
        <dt>CONTRIBUTION</dt><dd>${money(report.contribution)}</dd>
      </dl>
      ${w.market && month === current ? loanPanel(w) : ''}
      <h3>VOUCHERS · POSTING DATE</h3>
      ${report.entries.map(e => `<details>
        <summary>${date(e.day)} · ${e.from.toUpperCase()} → ${e.to.toUpperCase()} · ${money(e.ore)}</summary>
        REF ${e.ref} · ${e.type.toUpperCase()}
      </details>`).join('') || 'NO PAYMENTS'}
      <div><button id="close">[ESC] BACK</button></div>`
    const prev = dialog.querySelector<HTMLButtonElement>('#prev')!
    const next = dialog.querySelector<HTMLButtonElement>('#next')!
    const close = dialog.querySelector<HTMLButtonElement>('#close')!
    close.onclick = () => dialog.close()
    const accept = dialog.querySelector<HTMLButtonElement>('#borrow')
    if (accept) accept.onclick = () => {
      try {
        borrow(w, 'player', 'nord')
        refresh()
        render()
      } catch (error) {
        dialog.querySelector('[role=alert]')!.textContent = 'ERROR · ' + (error as Error).message
      }
    }
    function step(by: number) {
      const cursor = new Date(month + '-01T00:00:00Z')
      cursor.setUTCMonth(cursor.getUTCMonth() + by)
      month = cursor.toISOString().slice(0, 7)
      render()
    }
    prev.onclick = () => step(-1)
    next.onclick = () => step(1)
    dialog.onkeydown = event => {
      if (event.key === 'ArrowLeft') prev.click()
      if (event.key === 'ArrowRight') next.click()
    }
    if (dialog.open) close.focus()
  }
  render()
  dialog.onclose = () => { dialog.onkeydown = null }
  dialog.showModal()
}

function loanPanel(w: World) {
  const loan = w.market?.loan
  const plan = loan?.plan ?? schedule(w.day)
  return `<details id="loan">
    <summary>TRUCK LOAN · ${loan ? 'OWED ' + money(loan.outstanding) : 'OFFER ' + money(truckLoan.principal)}</summary>
    <p>BANK → NORD FREIGHT · ${truckLoan.monthlyBps/100}% MONTHLY · ${plan.length} MONTHS</p>
    <table>
      <thead><tr><th>DUE</th><th>PRINCIPAL</th><th>INTEREST</th><th>TOTAL DKK</th></tr></thead>
      <tbody>${plan.map(i => `<tr><td>${date(i.day)}</td><td>${money(i.payment)}</td>
        <td>${money(i.interest)}</td><td>${money(i.payment + i.interest)}</td></tr>`).join('')}</tbody>
    </table>
    ${loan ? '' : '<button id="borrow">[ACCEPT LOAN FOR NORD FREIGHT]</button>'}
    <div role="alert"></div>
  </details>`
}
