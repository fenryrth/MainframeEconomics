import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null } })
const load = name => server.ssrLoadModule('/src/sim/' + name + '.ts')
const { newWorld } = await load('world')
const { configure } = await load('dispatch')
const { advanceDay } = await load('freight')
const { available } = await load('ledger')
const { validateShares } = await load('ownership')
const { save, restore } = await load('save')
const { lastDay } = await load('calendar')
await server.close()

function run(seed, auto) {
  const w = newWorld('campaign', seed)
  if (auto) configure(w, 'player', 'truck-01', 9000, true)
  const cash = Object.values(w.cash).reduce((a,b) => a+b)
  const yearly = {}
  const nord = {}
  let grain = 20000, flour = 0, quiet = 0, longest = 0, lastDelivery = null
  let handled = 0, deliveries = 0
  while (w.day < lastDay) {
    advanceDay(w)
    const year = w.day.slice(0,4)
    yearly[year] ??= 0
    const count = w.receipts.length - deliveries
    yearly[year] += count
    nord[year] ??= 0
    for (let i=deliveries; i<w.receipts.length; i++) {
      if (w.receipts[i].company === 'nord') nord[year]++
    }
    deliveries += count
    if (count) lastDelivery = w.day
    quiet = count ? 0 : quiet + 1
    longest = Math.max(longest, quiet)
    while (handled < w.market.goods.length) {
      const g = w.market.goods[handled++]
      if (g.type === 'harvest') grain += g.kg
      if (g.type === 'mill') { grain -= g.kg; flour += g.kg }
      if (g.type === 'consume') flour -= g.kg
    }
    const stock = product => w.lots.filter(l => l.product === product).reduce((s,l) => s+l.kg,0)
    assert.equal(stock('grain'), grain, w.day)
    assert.equal(stock('flour'), flour, w.day)
    assert.equal(Object.values(w.cash).reduce((a,b) => a+b), cash, w.day)
    for (const actor of Object.keys(w.cash)) assert.ok(available(w, actor) >= 0, w.day)
    validateShares(w)
    assert.equal(w.trucks.length, 4)
    assert.equal(w.holds.length, w.trips.length)
  }
  const nordFinalYear = w.receipts.filter(r => r.company === 'nord' && r.arrival.startsWith('2050')).length
  for (let year=2041; year<=2050; year++) {
    assert.ok(yearly[year] > 0, 'No freight in ' + year)
    if (auto) assert.ok(nord[year] > 0, 'No Nord freight in ' + year)
  }
  assert.equal(w.trips.length, 0)
  const state = JSON.stringify(w)
  const compact = save(w)
  assert.ok(JSON.stringify(restore(compact)) === state, 'End save diverged')
  return { state, metrics: { seed, auto, cash: w.cash, grain, flour, yearly, nord, deliveries, lastDelivery,
    longest, nordFinalYear, pending: w.trips.length, open: w.offers.filter(o => o.status === 'open').length,
    listings: w.market.orders.length, postings: w.ledger.length, bytes: Buffer.byteLength(compact), memoryBytes: Buffer.byteLength(state) } }
}

mkdirSync('test-results', { recursive: true })
for (const seed of [1950,1951,1952]) {
  for (const auto of [false,true]) {
    const start = performance.now()
    const { state, metrics } = run(seed,auto)
    const again = run(seed,auto)
    assert.ok(again.state === state, 'Repeated campaigns diverged')
    metrics.pairSeconds = +((performance.now()-start)/1000).toFixed(2)
    writeFileSync(`test-results/${seed}-${auto}.json`, JSON.stringify(metrics,null,2))
    const { yearly, nord, ...summary } = metrics
    console.log({ ...summary, finalYear: yearly[2050] })
  }
}
