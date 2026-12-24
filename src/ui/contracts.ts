import { targetKg } from '../data/campaign'
import { book } from '../sim/freight'
import { quote, type Offer } from '../sim/offers'
import type { World } from '../sim/world'
import { amount, date, money } from './format'

export function contracts(root: HTMLElement, world: World, refresh: () => void) {
  const panel = root.querySelector('section')!
  const dialog = root.querySelector('dialog')!
  if (world.market?.closure) {
    panel.innerHTML = '<p>NORD FREIGHT CLOSED · OPEN ACCOUNTS FOR DETAILS</p>'
    return
  }
  const fleet = world.trucks.filter(t => t.owner === 'nord')
  const truck = fleet.find(t => !t.busy) ?? fleet[0]
  const label = (id: string) => id.replace('-', ' ').toUpperCase()
  const rival = world.trips.find(t => t.company === 'west')
  const offers = world.offers.filter(o => o.status === 'open')
  const receipt = world.receipts.filter(r => r.company === 'nord').at(-1)
  const rows = !truck ? [] : offers.map((offer, i) => {
    const { net, perDay } = quote(offer, truck)
    return `<tr>
      <td><button ${truck.busy ? 'disabled' : ''}>[${i + 1}] ${offer.mill.toUpperCase()}</button></td>
      <td>${offer.kg / 1000} t</td><td>${offer.days}</td>
      <td>${amount(offer.fee)}</td><td>${amount(offer.wage)}</td>
      <td>${amount(net)}</td><td>${amount(perDay)}</td>
      ${offer.deadline ? `<td>${date(offer.deadline)}</td>` : ''}
    </tr>`
  })
  panel.innerHTML = `
    ${fleet.map(t => {
      const trip = world.trips.find(tr => tr.truckId === t.id)
      const route = world.offers.find(o => o.id === trip?.offerId)
      return `<div class="fleet">${label(t.id)} · ${t.capacityKg / 1000} t
        <strong>${trip ? `IN TRANSIT · GRAIN → ${route!.mill.toUpperCase()} · ARRIVAL ${date(trip.arrival)}` : 'AVAILABLE · AARHUS'}</strong></div>`
    }).join('')}
    ${rival ? `<p class="hint">WEST FREIGHT TOOK ${world.offers.find(o => o.id === rival.offerId)!.mill.toUpperCase()} · ${date(rival.departure)}</p>` : ''}
    <fieldset><legend>CONTRACTS · AARHUS · GRAIN · DKK</legend>
      ${rows.length ? `<table>
        <thead><tr><th>TO</th><th>CARGO</th><th>DAYS</th><th>FEE</th><th>WAGE</th><th>NET</th><th>NET/DAY</th>${world.market ? '<th>WEST FROM</th>' : ''}</tr></thead>
        <tbody>${rows.join('')}</tbody></table>` : truck ? 'NO OPEN CONTRACTS' : 'NO TRUCK · CHECK ACCOUNTS'}
    </fieldset>
    <p class="hint">${!truck ? '' : truck.busy ? 'TRUCK BUSY · CONTRACTS LOCKED UNTIL ARRIVAL' :
      offers.length ? '[↑↓] SELECT   [ENTER] REVIEW CONTRACT' : ''}</p>
    ${receipt ? `<fieldset id="receipt" role="status">
      <legend>LAST RECEIPT · ${date(receipt.arrival)}</legend>
      <div>${receipt.kg / 1000} t GRAIN · AARHUS → ${receipt.mill.toUpperCase()}</div>
      <dl>
        <dt>${receipt.mill.toUpperCase()} MILL → NORD FREIGHT</dt><dd>${money(receipt.fee)}</dd>
        <dt>NORD FREIGHT → HOUSEHOLDS · WAGE</dt><dd>${money(receipt.wage)}</dd>
        <dt>NET · NORD FREIGHT</dt><dd>${money(receipt.net)}</dd>
      </dl>
    </fieldset>` : ''}`

  function review(offer: Offer) {
    dialog.className = ''
    const { net, perDay } = quote(offer, truck)
    const mill = offer.mill.toUpperCase()
    dialog.innerHTML = `
      <h2 id="terms">NORD FREIGHT · ${fleet.length === 1 ? label(truck.id) : 'SELECT TRUCK'}</h2>
      ${fleet.length > 1 ? `<select aria-label="Truck">${fleet.map(t =>
        `<option value="${t.id}" ${t.busy ? 'disabled' : ''} ${t === truck ? 'selected' : ''}>${label(t.id)} · ${t.busy ? 'BUSY' : 'AVAILABLE'}</option>`).join('')}</select>` : ''}
      ${offer.deadline ? `<div>WEST FREIGHT CAN BOOK FROM ${date(offer.deadline)}</div>` : ''}
      <p>${offer.stockAtBid === undefined ? "OPENING CONTRACT" : `STOCK AT BID · ${offer.stockAtBid / 1000} t OF ${targetKg / 1000} t TARGET`}</p>
      <p>AARHUS → ${mill} · ${offer.kg / 1000} t GRAIN · ${offer.days} DAYS</p>
      <dl>
        <dt>FEE FROM ${mill} MILL</dt><dd>${money(offer.fee)}</dd>
        <dt>DRIVER WAGE NOW</dt><dd>−${money(offer.wage)}</dd>
        <dt>NET</dt><dd>${money(net)}</dd>
        <dt>NET/DAY</dt><dd>${money(perDay)}</dd>
      </dl>
      <dl>
        <dt>PRIVATE · UNCHANGED</dt><dd>${money(world.cash.player)}</dd>
        <dt>NORD FREIGHT · NOW</dt><dd>${money(world.cash.nord)}</dd>
        <dt>AFTER DEPARTURE</dt><dd>${money(world.cash.nord - offer.wage)}</dd>
        <dt>AFTER DELIVERY</dt><dd>${money(world.cash.nord + net)}</dd>
      </dl>
      <div role="alert"></div>
      <button id="confirm" autofocus>[ENTER] CONFIRM</button>
      <button id="cancel">[ESC] CANCEL</button>`
    dialog.querySelector<HTMLButtonElement>('#cancel')!.onclick = () => dialog.close()
    dialog.querySelector<HTMLButtonElement>('#confirm')!.onclick = () => {
      if (!dialog.open) return
      try {
        book(world, { actor: 'player', company: 'nord', truckId: dialog.querySelector('select')?.value ?? truck.id, offerId: offer.id })
      } catch (error) {
        dialog.querySelector('[role=alert]')!.textContent = 'ERROR · ' + (error as Error).message
        return
      }
      dialog.close()
      refresh()
      root.querySelector<HTMLButtonElement>('#pause')!.focus()
    }
    dialog.showModal()
  }

  const buttons = Array.from(panel.querySelectorAll<HTMLButtonElement>('tbody button'))
  buttons.forEach((button, i) => {
    button.onclick = () => review(offers[i])
    button.onkeydown = event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      event.preventDefault()
      buttons[(i + (event.key === 'ArrowUp' ? -1 : 1) + buttons.length) % buttons.length].focus()
    }
  })
}
