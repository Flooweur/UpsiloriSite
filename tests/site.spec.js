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

test('desktop and mobile layouts', async ({ page }) => {
  await visit(page)
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [780, 1024],
    [390, 844],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height })
    const title = await page.locator('strong').boundingBox()
    expect(title.x).toBeGreaterThan(0)
    expect(title.x + title.width).toBeLessThan(width)
    await expect(page.locator('#letter')).toBeHidden()
  }
})
test('real WebGL cake, keyboard rotation and sound control', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await visit(page)
  const cake = page.locator('canvas')
  await expect.poll(() => cake.evaluate((c) => c.width)).toBeGreaterThan(300)
  await expect(cake).toBeVisible()
  const before = await cake.screenshot()
  await cake.press('ArrowRight')
  expect(before.equals(await cake.screenshot())).toBe(false)
  if (site.birthday) {
    await page.locator('#sound').click()
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true')
    await page.locator('#sound').click()
    const lit = await cake.screenshot()
    await page.locator('#wish').click()
    expect(lit.equals(await cake.screenshot())).toBe(false)
    await page.locator('#wish').click()
    await expect(page.locator('#wish')).toContainText('Faire un vœu')
  }
  expect(errors).toEqual([])
})
test('note stays plain text, wish opens it and Escape closes it', async ({
  page,
}) => {
  test.skip(!site.birthday)
  await visit(page, 'Coucou <em>toi</em> !\n\nUne amie')
  await expect(page.locator('#intro')).toHaveText('Coucou <em>toi</em> !')
  await expect(page.locator('#signature')).toHaveText('Une amie')
  await page.locator('#wish').click()
  await expect(page.locator('dialog')).toBeVisible()
  await expect(page.locator('dialog em')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toBeHidden()
  await page.locator('#letter').click()
  await page.locator('#close').click()
})
test('mobile fallback without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await visit(page)
  const img = page.locator('#fallback')
  await expect(img).toBeVisible()
  await expect
    .poll(() => img.evaluate((i) => i.naturalWidth))
    .toBeGreaterThan(0)
  if (site.birthday) {
    await page.locator('#wish').click()
    await expect(img).toHaveAttribute('src', '/wish.webp')
    await expect
      .poll(() => img.evaluate((i) => i.naturalWidth))
      .toBeGreaterThan(0)
  }
})

test('long letters stay in the dialog and candle relighting cancels the reveal', async ({
  page,
}) => {
  test.skip(!site.birthday)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 360, height: 800 })
  const long = 'Un long message pour ton anniversaire. '.repeat(20)
  await visit(page, long + '\nSignature')
  await expect(page.locator('#letter')).toBeVisible()
  await expect(page.locator('#intro')).toHaveText(site.invitation)
  await page.locator('#wish').click()
  await expect(page.locator('.confetti')).toHaveCount(1)
  await page.locator('#wish').click()
  await page.waitForTimeout(1250)
  await expect(page.locator('dialog')).toBeHidden()
  await page.locator('#letter').click()
  await expect(page.locator('article')).toHaveText(long)
})
