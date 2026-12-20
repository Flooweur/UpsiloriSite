import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import { mkdirSync } from 'node:fs'
mkdirSync('test-results', { recursive: true })
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const p = await b.newPage({ reducedMotion: 'reduce', deviceScaleFactor: 1.5 })
p.on('pageerror', console.error)
p.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
await p.route('http://upsilori.test/**', (r) => {
  let path = new URL(r.request().url()).pathname
  if (path === '/message.txt')
    return r.fulfill({ contentType: 'text/plain', body: '' })
  return r.fulfill({ path: 'dist' + (path === '/' ? '/index.html' : path) })
})
for (const [width, height] of [
  [1280, 800],
  [390, 844],
]) {
  await p.setViewportSize({ width, height })
  await p.goto('http://upsilori.test', { waitUntil: 'networkidle' })
  await p.waitForTimeout(500)
  await p.screenshot({ path: 'test-results/' + width + '.png', fullPage: true })
  if (width === 1280 && (await p.locator('canvas').isVisible())) {
    for (const name of ['cake', 'wish']) {
      if (name === 'wish') await p.locator('#wish').click()
      const data = await p.evaluate(async () => {
        const c = document.querySelector('canvas')
        c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
        c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
        return c.toDataURL('image/webp', 0.97)
      })
      writeFileSync(
        'public/' + name + '.webp',
        Buffer.from(data.split(',')[1], 'base64'),
      )
    }
  }
}
await b.close()
