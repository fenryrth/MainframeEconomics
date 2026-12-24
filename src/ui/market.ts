import { flourPrice, targetKg } from '../data/campaign'
import { recentBids, recentPayments, stock } from '../sim/market'
import type { World } from '../sim/world'
import { date, money } from './format'

function chart(w: World) {
  const bids = recentBids(w)
  if (!bids.length) return '<p>NO BIDS IN THE LAST 30 DAYS</p>'
  const max = Math.max(...bids.map(b => b.fee))
  const lines = (['odense', 'aalborg'] as const).map(mill => {
    const points = bids.filter(b => b.mill === mill).map(b => {
      const age = (Date.parse(w.day) - Date.parse(b.day)) / 86400000
      return { x: 8 + (29 - age) * 20, y: 112 - b.fee / max * 100, b }
    })
    return `<g class="${mill}">
      <polyline fill="none" stroke-width="2" points="${points.map(p => p.x + ',' + p.y).join(' ')}"/>
      ${points.map(({ x, y, b }) => `<circle cx="${x}" cy="${y}" r="4">
        <title>${mill} · ${date(b.day)} · ${money(b.fee)}</title></circle>`).join('')}
    </g>`
  })
  return `<div class="plot">
      <svg viewBox="0 0 596 120" aria-hidden="true">${lines.join('')}</svg>
      <div>−29 DAYS <span>0 – ${money(max)}</span> TODAY</div>
    </div>
    <details><summary>ALL BIDS · DKK</summary>
      ${bids.map(b => `<div>${date(b.day)} · ${b.mill.toUpperCase()} · ${money(b.fee)}</div>`).join('')}
    </details>`
}

export function showMarket(dialog: HTMLDialogElement, w: World) {
  const payments = recentPayments(w)
  const bids = recentBids(w)
  const mills = (['odense', 'aalborg'] as const).map(mill => {
    const latest = bids.filter(b => b.mill === mill).at(-1)
    const flour = w.lots.filter(l => l.owner === mill && l.product === 'flour').reduce((n,l) => n + l.kg, 0)
    const kg = stock(w, mill)
    return `<div class="${mill}">${mill.toUpperCase()} · ${(kg - flour)/1000} t GRAIN · ${flour/1000} t FLOUR
      · ${latest ? date(latest.day) + ' · ' + money(latest.fee) : 'NO RECENT BID'}</div>`
  })
  const blocked = w.cash.households < flourPrice && w.lots.some(l => l.product === 'flour')
  dialog.className = 'market'
  dialog.innerHTML = `
    <h2 id="terms">MARKET SNAPSHOT · ${date(w.day)}</h2>
    <p>STOCK · TARGET ${targetKg/1000} t PER MILL / LATEST BID</p>
    ${mills.join('')}
    ${blocked ? `<div role="alert">UNSOLD FLOUR · HOUSEHOLDS HAVE ${money(w.cash.households)} / NEED ${money(flourPrice)}</div>` : ''}
    <h3>FREIGHT BIDS · LAST 30 DAYS</h3>${chart(w)}
    <h3>LATEST PAYMENTS</h3>
    ${payments.length ? payments.map(e => `<div class="payment">
      <span>${date(e.day)} · ${e.from.toUpperCase()} → ${e.to.toUpperCase()}</span>
      <span>${money(e.ore)}</span></div>`).join('') : 'NO PAYMENTS YET'}
    <div><button>[ESC] BACK</button></div>`
  const close = dialog.querySelector('button')!
  close.onclick = () => dialog.close()
  dialog.showModal()
  close.focus()
}
