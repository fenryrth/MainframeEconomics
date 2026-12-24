import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  for (const [width, height] of [[1280, 720], [1600, 1360]]) {
    const page = await browser.newPage({ viewport: { width, height } })
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    await page.clock.install({ time: new Date('2025-01-01T00:00:00Z') })
    await page.clock.pauseAt(new Date('2025-01-01T00:00:01Z'))
    await page.goto(server.resolvedUrls.local[0])
    const key = k => page.keyboard.press(k)
    const text = selector => page.locator(selector).innerText()
    await key('Enter')
    await key('1')
    const before = await text('main')
    await key('Enter')
    await key('Escape')
    assert.equal(await text('main'), before)
    assert.match(await text(':focus'), /ODENSE/)
    if (width === 1280) {
      await key('Enter')
      await key('Enter')
    } else {
      await page.getByRole('button', { name: /ODENSE/ }).click()
      await page.locator('#confirm').dblclick()
    }
    assert.match(await text('#company'), /1,880 DKK/)
    assert.match(await text('section'), /ARRIVAL 03 JAN 1950/)
    await key('+')
    assert.equal(await text('[aria-pressed=true]'), '[4×]')
    await key('Space')
    await page.clock.runFor(500)
    await key('s')
    assert.match(await text('#save-status'), /SAVED · 02 JAN 1950/)
    await page.reload()
    await key('Escape')
    await key('2')
    assert.match(await text('#pause'), /PAUSED/)
    assert.equal(await text('time'), '02 JAN 1950')
    await key('+')
    await key('Space')
    await page.clock.runFor(500)
    assert.equal(await text('time'), '03 JAN 1950')
    assert.match(await text('#receipt'), /ODENSE MILL → NORD FREIGHT/)
    assert.match(await text('#receipt'), /230 DKK/)
    assert.match(await text('#company'), /2,230 DKK/)
    assert.match(await text('#private'), /5,000 DKK/)
    assert.ok(await page.evaluate(() => document.body.scrollHeight <= innerHeight))
    await key('Escape')
    await key('1')
    page.once('dialog', dialog => dialog.dismiss())
    await key('s')
    assert.equal(await text('#save-status'), 'SAVE CANCELLED')
    await key('Escape')
    await key('2')
    assert.equal(await text('time'), '02 JAN 1950')
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('Quota') } })
    await key('s')
    assert.equal(await text('#save-status'), 'SAVE FAILED')
    assert.deepEqual(errors, [])
    console.log(`Odense OK · ${width} × ${height}`)
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
