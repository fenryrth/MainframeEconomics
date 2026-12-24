import { wealth } from '../sim/wealth'
import { bids } from '../data/campaign'
import { declare, distributable, register, type Decision, type Issuer } from '../sim/dividends'
import { acceptListing } from '../sim/exchange'
import { controls, maximum, setLimit, millAccounts, mills, security } from '../sim/ownership'
import type { World } from '../sim/world'
import { date, money } from './format'

export function portfolio(dialog: HTMLDialogElement, w: World, refresh: () => void) {
  const market = w.market!
  const values = wealth(w)
  dialog.className = 'market books'
  const companies = (['nord', ...mills] as Issuer[]).filter(i => controls(register(w,i), 'player'))
  const holdings = mills.map(mill => {
    const register = market.books[mill]
    const shares = register.holders.player ?? 0
    return `<tr><td>${mill.toUpperCase()} MILL</td><td>${shares} / ${register.issued}</td>
      <td>${shares * 100 / register.issued}%</td><td>${controls(register,'player') ? 'YES' : 'NO'}</td></tr>`
  })
  const stats = mills.map(mill => {
    const { revenue, expenses, inventory, profit } = millAccounts(w, mill)
    return `<tr><td>${mill.toUpperCase()}</td><td>${money(revenue)}</td><td>${money(expenses)}</td>
      <td>${money(inventory)}</td><td>${money(profit)}</td></tr>`
  })
  dialog.innerHTML = `
    <h2 id="terms">PRIVATE PORTFOLIO · ${date(w.day)}</h2>
    <details id="wealth"><summary>NET WORTH · ${money(values.total)} · CASH ${money(w.cash.player)}</summary>
      <div>NORD FREIGHT · BOOK ESTIMATE · ${money(values.nord)}</div>
      ${values.insolvent ? '<div role="alert">NO RESIDUAL VALUE FOR SHARES AFTER CREDITORS</div>' : ''}
      ${values.stakes.map(s => `<div>${s.mill.toUpperCase()} · ${s.day ? 'TRADE ' + date(s.day) : 'BOOK ESTIMATE'} · ${money(s.value)}</div>`).join('')}
    </details>
    <table><thead><tr><th>COMPANY</th><th>SHARES</th><th>STAKE</th><th>CONTROL</th></tr></thead>
      <tbody>${market.closure ? '' : `<tr><td>NORD FREIGHT</td><td>${w.nordShares.player} / 100</td>
      <td>${w.nordShares.player}%</td><td>${w.nordShares.player > 50 ? 'YES' : 'NO'}</td></tr>`}
      ${holdings.join('')}</tbody></table>
    <h3>MILL ACCOUNTS · SINCE OPENING</h3>
    <table><thead><tr><th>MILL</th><th>REVENUE</th><th>COST</th><th>STOCK</th><th>PROFIT</th></tr></thead>
      <tbody>${stats.join('')}</tbody></table>
    ${mills.map(mill => {
      const { cash, debt, price, trades, last, pe } = security(w, mill)
      return `<details class="history"><summary>${mill.toUpperCase()} · LAST ${last ? money(last.price) + ' · ' + date(last.day) : 'UNKNOWN'}</summary>
        FREE ${money(cash)} · DEBT ${money(debt)} · INDICATION ${money(price)}
        ${pe === undefined ? '' : '<div>P/E · 365 DAYS · ' + pe.toFixed(2) + '</div>'}
        ${trades.map(t => `<div>${date(t.day)} · ${t.count} × ${money(t.price)} · ${t.seller.toUpperCase()} → ${t.buyer.toUpperCase()}</div>`).join('')}
        </details>`
    }).join('')}
    ${companies.length ? `<details id="management"><summary>MANAGE COMPANY</summary>
      <select aria-label="Company">${companies.map(i => `<option value="${i}">${i.toUpperCase()}</option>`).join('')}</select>
      <div id="actions"></div>
      <div role="alert"></div>
    </details>` : ''}
    <h3>HOUSEHOLDS · OPEN ORDERS</h3>
    ${market.orders.map(o => {
      const total = o.count * o.price
      const buying = o.side === 'ask'
      return `<details class="order"><summary>${buying ? 'BUY' : 'SELL'} ${o.mill.toUpperCase()} · ${o.count} × ${money(o.price)} · EXPIRES ${date(o.expires)}</summary>
        <div>PRIVATE ${buying ? '←' : '→'} HOUSEHOLDS · ${o.count} SHARES</div>
        <div>TOTAL ${money(total)} · CASH AFTER ${money(w.cash.player + (buying ? -total : total))}</div>
        <button data-order="${o.id}">[CONFIRM ${buying ? 'BUY' : 'SALE'}]</button><div role="alert"></div></details>`
    }).join('') || 'NO ORDERS'}
    <button id="close">[ESC] BACK</button>`
  dialog.querySelector<HTMLButtonElement>('#close')!.onclick = () => dialog.close()
  const company = dialog.querySelector<HTMLSelectElement>('#management select')
  if (company) {
    const actions = dialog.querySelector<HTMLElement>('#actions')!
    const error = dialog.querySelector<HTMLElement>('#management [role=alert]')!
    function management() {
      const issuer = company!.value as Issuer
      error.textContent = ''
      const cap = distributable(w, issuer)
      const pending = market.decisions.find((d): d is Decision => 'perShare' in d && d.issuer === issuer && d.day === w.day)
      actions.innerHTML = pending ? `DUE TOMORROW · ${money(pending.perShare)} PER SHARE` :
        cap > 0 ? `<label>DIVIDEND · ØRE PER SHARE (MAX ${cap})
        <input type="number" step="1" min="1" max="${cap}" value="${Math.min(cap,100)}"></label>
        <button id="declare">[DECLARE FOR TOMORROW]</button>` : 'NO DISTRIBUTABLE PROFIT'
      if (issuer !== 'nord') {
        actions.insertAdjacentHTML('beforeend', `<div><label>MAX FREIGHT · DKK
          <input id="limit" type="number" min="${bids[issuer].min/100}" max="${bids[issuer].max/100}"
            value="${maximum(w,issuer)/100}"></label>
          <button id="apply">[APPLY TO NEW BIDS]</button></div>`)
        actions.querySelector<HTMLButtonElement>('#apply')!.onclick = () => {
          try {
            setLimit(w, 'player', issuer, actions.querySelector<HTMLInputElement>('#limit')!.valueAsNumber * 100)
            management()
            error.setAttribute('role','status')
            error.textContent = 'SAVED FOR NEW BIDS'
          } catch (e) { error.setAttribute('role','alert'); error.textContent = 'ERROR · ' + (e as Error).message }
        }
      }
      const button = actions.querySelector<HTMLButtonElement>('#declare')
      if (button) button.onclick = () => {
        try {
          declare(w, 'player', issuer, actions.querySelector('input')!.valueAsNumber)
          management()
        } catch (e) { error.setAttribute('role','alert'); error.textContent = 'ERROR · ' + (e as Error).message }
      }
    }
    company.onchange = management
    management()
  }
  dialog.querySelectorAll<HTMLButtonElement>('[data-order]').forEach(button => {
    button.onclick = () => {
      try {
        acceptListing(w, 'player', button.dataset.order!)
      } catch (error) {
        button.nextElementSibling!.textContent = 'ERROR · ' + (error as Error).message
        return
      }
      refresh()
      portfolio(dialog, w, refresh)
    }
  })
  if (!dialog.open) dialog.showModal()
  else dialog.querySelector<HTMLButtonElement>('#close')!.focus()
}
