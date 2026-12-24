import { controls, millAccounts, mills } from '../sim/ownership'
import type { World } from '../sim/world'
import { date, money } from './format'

export function portfolio(dialog: HTMLDialogElement, w: World) {
  const market = w.market!
  dialog.className = 'market books'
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
    <p>PERSONAL CASH · ${money(w.cash.player)}</p>
    <table><thead><tr><th>COMPANY</th><th>SHARES</th><th>STAKE</th><th>CONTROL</th></tr></thead>
      <tbody>${market.closure ? '' : `<tr><td>NORD FREIGHT</td><td>${w.nordShares.player} / 100</td>
      <td>${w.nordShares.player}%</td><td>${w.nordShares.player > 50 ? 'YES' : 'NO'}</td></tr>`}
      ${holdings.join('')}</tbody></table>
    <h3>MILL ACCOUNTS · SINCE OPENING</h3>
    <table><thead><tr><th>MILL</th><th>REVENUE</th><th>COST</th><th>STOCK</th><th>PROFIT</th></tr></thead>
      <tbody>${stats.join('')}</tbody></table>
    <h3>HOUSEHOLDS · OPEN ORDERS</h3>
    ${market.orders.map(o => `<div>${o.mill.toUpperCase()} · ${o.side.toUpperCase()} · ${o.count} × ${money(o.price)} · EXPIRES ${date(o.expires)}</div>`).join('') || 'NO ORDERS'}
    <button id="close">[ESC] BACK</button>`
  dialog.querySelector<HTMLButtonElement>('#close')!.onclick = () => dialog.close()
  dialog.showModal()
}
