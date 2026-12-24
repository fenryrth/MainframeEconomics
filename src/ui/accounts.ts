import { configure, dispatch } from '../sim/dispatch'
import { inventory, purchase, resaleValue, sell } from '../sim/fleet'
import { truckLoan } from '../data/campaign'
import { borrow, inDefault, schedule, repayArrears } from '../sim/loan'
import { firstDay } from '../sim/calendar'
import { accounts } from '../sim/statement'
import type { World } from '../sim/world'
import { date, money } from './format'

export function showAccounts(dialog: HTMLDialogElement, w: World, refresh: () => void) {
  const current = w.day.slice(0, 7)
  let month = current
  dialog.className = 'market books'
  function render() {
    const report = accounts(w, month)
    const closed = w.market?.closure
    const trading = month === current && !closed && !inDefault(w)
    dialog.innerHTML = `
      <h2 id="terms">NORD FREIGHT · ACCOUNTS · ${month}</h2>
      <button id="prev" ${month === firstDay.slice(0,7) ? 'disabled' : ''}>[←] PREV</button>
      <button id="next" ${month === current ? 'disabled' : ''}>[→] NEXT</button>
      <span>${report.closed ? 'CLOSED' : 'TO DATE'}</span>
      <div class="columns"><div>
      <h3>CASH FLOW</h3>
      <dl>
        <dt>OPENING CASH</dt><dd>${money(report.openingCash)}</dd>
        <dt>IN</dt><dd>${money(report.incoming)}</dd>
        <dt>OUT</dt><dd>${money(report.outgoing)}</dd>
        <dt>CLOSING CASH</dt><dd>${money(report.closingCash)}</dd>
        <dt>NET CASH FLOW</dt><dd>${money(report.cashFlow)}</dd>
      </dl>
      <h3>BALANCE</h3>
      <dl>
        <dt>TRUCKS</dt><dd>${money(report.trucks)}</dd>
        <dt>ASSETS</dt><dd>${money(report.assets)}</dd>
        <dt>LIABILITIES</dt><dd>${money(report.liabilities)}</dd>
        <dt>EQUITY</dt><dd>${money(report.equity)}</dd>
      </dl></div><div>
      <h3>PROFIT AND LOSS</h3>
      <dl>
        <dt>FREIGHT INCOME</dt><dd>${money(report.income)}</dd>
        <dt>WAGES</dt><dd>${money(report.wages)}</dd>
        <dt>CONTRIBUTION</dt><dd>${money(report.contribution)}</dd>
        <dt>INTEREST</dt><dd>${money(report.interest)}</dd>
        <dt>DEPRECIATION</dt><dd>${money(report.depreciation)}</dd>
        <dt>DISPOSALS</dt><dd>${money(report.disposal)}</dd>
        <dt>RESULT</dt><dd>${money(report.result)}</dd>
      </dl></div></div>
      ${closed && month >= closed.day.slice(0,7) ? `
        <h3>LIQUIDATION · ${date(closed.day)}</h3>
        <dl><dt>BANK CLAIM</dt><dd>${money(closed.claim)}</dd>
          <dt>PAID TO BANK</dt><dd>${money(closed.bankPaid)}</dd>
          <dt>BANK LOSS · NON-CASH</dt><dd>${money(closed.bankLoss)}</dd>
          <dt>PAID TO OWNER</dt><dd>${money(closed.ownerPaid)}</dd></dl>` : ''}
      ${w.market && trading ? loanPanel(w) : ''}
      ${trading ? inventory(w).map(t =>
        `<details><summary>DEALER · ${t.id.replace('-', ' ').toUpperCase()} · ${t.capacityKg / 1000} t · ${money(t.price)}</summary>
          AARHUS · NORD FREIGHT
          <button data-buy="${t.id}">[BUY FOR ${money(t.price)}]</button>
          <div role="alert"></div></details>`).join('') : ''}
      ${trading && w.market ? w.trucks.filter(t => t.owner === 'nord' && !t.busy).map(t =>
        `<details><summary>SELL ${t.id.toUpperCase()} · ${money(resaleValue(w,t.id))}</summary>
          TRANSFER TO DEALER
          <button data-sell="${t.id}">[CONFIRM SALE]</button>
          <div role="alert"></div></details>`).join('') : ''}
      ${trading ? w.trucks.filter(t => t.owner === 'nord').map(t => {
        const rule = w.rules.filter(r => r.truckId === t.id).at(-1)
        return `<details class="auto"><summary>AUTO · ${t.id.toUpperCase()} · ${dispatch(w,t.id).reason}</summary>
          <label>MIN NET/DAY DKK <input type="number" min="0" step="1" value="${(rule?.minimum ?? 9000)/100}"></label>
          ${w.market ? `<label class="spend"><input type="checkbox" ${rule?.consume ? 'checked' : ''}>
            PAY &amp; SPEND MONTHLY DIVIDEND ABOVE 4,500 DKK · DEBT-FREE ONLY</label>` : ''}
          <button data-auto="${t.id}">[ENABLE]</button><button data-auto="${t.id}" data-off>[OFF]</button>
          <div role="alert"></div></details>`
      }).join('') : ''}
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
    dialog.querySelectorAll<HTMLButtonElement>('[data-sell]').forEach(button => {
      button.onclick = () => {
        try {
          sell(w, 'player', 'nord', button.dataset.sell!)
          refresh()
          render()
        } catch (error) {
          button.nextElementSibling!.textContent = 'ERROR · ' + (error as Error).message
        }
      }
    })
    dialog.querySelectorAll<HTMLButtonElement>('[data-auto]').forEach(button => {
      button.onclick = () => {
        const input = button.parentElement!.querySelector('input')!
        try {
          configure(w, 'player', button.dataset.auto!, button.hasAttribute('data-off') ? null : input.valueAsNumber * 100,
            !!button.parentElement!.querySelector<HTMLInputElement>('input[type=checkbox]')?.checked)
          refresh()
          render()
        } catch (e) {
          button.parentElement!.querySelector('[role=alert]')!.textContent = 'ERROR · ' + (e as Error).message
        }
      }
    })
    dialog.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach(button => {
      button.onclick = () => {
        try {
          purchase(w, 'player', 'nord', button.dataset.buy!)
          refresh()
          render()
        } catch (error) {
          button.nextElementSibling!.textContent = 'ERROR · ' + (error as Error).message
        }
      }
    })
    const accept = dialog.querySelector<HTMLButtonElement>('#borrow, #repay')
    if (accept) accept.onclick = () => {
      try {
        if (accept.id === 'borrow') borrow(w, 'player', 'nord')
        else repayArrears(w, 'player', 'nord')
        refresh()
        render()
      } catch (error) {
        dialog.querySelector('#loan [role=alert]')!.textContent = 'ERROR · ' + (error as Error).message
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
      if ((event.target as HTMLElement).matches('input,select')) return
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
  const late = plan.find(i => i.status === 'overdue')
  const next = plan.find(i => i.status === 'scheduled')
  return `${loan && next ? `<div>NEXT · ${date(next.day)} · ${money(next.payment + next.interest)}</div>` : ''}
    ${late ? `<div role="alert">OVERDUE · ${date(late.day)} · ${money(late.payment + late.interest)}</div>
      <button id="repay">[PAY OLDEST ARREARS]</button>` : ''}
    <details id="loan">
    <summary>TRUCK LOAN · ${loan ? 'OWED ' + money(loan.outstanding) : 'OFFER ' + money(truckLoan.principal)}</summary>
    <p>BANK → NORD FREIGHT · ${truckLoan.monthlyBps/100}% MONTHLY · ${plan.length} MONTHS</p>
    <table>
      <thead><tr><th>DUE</th><th>PRINCIPAL</th><th>INTEREST</th><th>TOTAL DKK</th><th>STATE</th></tr></thead>
      <tbody>${plan.map(i => `<tr><td>${date(i.day)}</td><td>${money(i.payment)}</td>
        <td>${money(i.interest)}</td><td>${money(i.payment + i.interest)}</td><td>${i.status.toUpperCase()}</td></tr>`).join('')}</tbody>
    </table>
    ${loan ? '' : '<button id="borrow">[ACCEPT LOAN FOR NORD FREIGHT]</button>'}
    <div role="alert"></div>
  </details>`
}
