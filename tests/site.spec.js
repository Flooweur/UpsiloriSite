import { test, expect } from '@playwright/test'
import { resolve, sep } from 'node:path'
import site from '../site.js'

test.use({
  launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  reducedMotion: 'reduce',
})
async function visit(page, note = '') {
  // Serve the production build without requiring a second local process.
  const base = 'http://upsilori.test'
  const root = resolve('dist')
  await page.route(base + '/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/message.txt')
      return route.fulfill({
        contentType: 'text/plain; charset=utf-8',
        body: note,
      })
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path))
    if (!file.startsWith(root + sep)) return route.abort()
    return route.fulfill({ path: file })
  })
  await page.goto(base)
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('strong')).toContainText(site.name)
}

for (const [width, height] of [
  [1280, 800],
  [390, 844],
  [320, 640],
]) {
  test('centered note at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await visit(
      page,
      'Un petit mot pour toi.\n\nQue cette année soit pleine de surprises !\nSignature',
    )
    await expect(page.locator('#message')).toBeVisible()
    await expect(page.locator('#signature')).toHaveText('Signature')
    const box = await page.locator('article').boundingBox()
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1)
    expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThan(1)
    await expect(page.locator('main button,header,dialog,img')).toHaveCount(0)
    if (site.bubbles)
      await expect
        .poll(() => page.locator('canvas').evaluate((c) => c.width))
        .toBe(width)
    if (process.env.PREVIEW)
      await page.screenshot({ path: 'test-results/note-' + width + '.png' })
  })
}
test('empty message leaves just the greeting', async ({ page }) => {
  await visit(page)
  await expect(page.locator('.note')).toBeHidden()
  await expect(page.locator('h1')).toContainText(site.greeting)
  if (process.env.PREVIEW)
    await page.screenshot({ path: 'test-results/greeting.png' })
})
test('long text without WebGL scrolls and never runs markup', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 720 })
  await page.addInitScript(() => {
    window.WebGL2RenderingContext = undefined
  })
  const text = '<em>Bonjour</em> ' + 'Une belle journée à toi. '.repeat(60)
  await visit(page, text + '\nSignature')
  await expect(page.locator('#message')).toHaveText(text)
  await expect(page.locator('em')).toHaveCount(0)
  await page.locator('#signature').scrollIntoViewIfNeeded()
  await expect(page.locator('#signature')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  )
})

for (const width of [320, 1280]) {
  test(
    'guide opens by keyboard below the signature at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await visit(
        page,
        'Un message tout en français. '.repeat(16) + '\nSignature',
      )
      const summary = page.locator('summary')
      const guide = page.locator('.guide')
      await expect(guide).toBeHidden()
      const signature = await page.locator('#signature').boundingBox()
      expect((await summary.boundingBox()).y).toBeGreaterThan(
        signature.y + signature.height,
      )
      await summary.press('Enter')
      await expect(guide).toBeVisible()
      await expect(guide.locator('li code')).toHaveText([
        'git --version',
        'node -p "process.release.lts ? process.version : \'Non LTS\'"',
      ])
      await expect(guide.locator('a[href*="claude.com"]')).toHaveCount(0)
      await expect(guide.locator('pre code')).toHaveText(
        'git clone https://github.com/Flooweur/UpsiloriSite.git\ncd UpsiloriSite\nnpm ci\nclaude',
      )
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width)
      await summary.press('Enter')
      await expect(guide).toBeHidden()
    },
  )
}
