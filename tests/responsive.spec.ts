import { expect, test, type Page } from '@playwright/test'

async function reachCard(page: Page, nextCount: number) {
  await page.getByRole('button', { name: 'Start recap' }).click()
  for (let index = 0; index < nextCount; index += 1) {
    await page.getByRole('button', { name: 'Next card' }).click()
  }
}

const viewportCases = [
  { width: 320, height: 720, framed: false },
  { width: 600, height: 850, framed: false },
  { width: 844, height: 390, framed: false },
  { width: 1024, height: 600, framed: false },
  { width: 640, height: 736, framed: true },
  { width: 1440, height: 900, framed: true },
]

for (const { width, height, framed } of viewportCases) {
  test(`recap layout at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const island = page.locator('.device-island')
    if (framed) {
      await expect(island).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(height)
    } else {
      await expect(island).toBeHidden()
      expect((await page.locator('.phone').boundingBox())?.width).toBe(width)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}

for (const { width, height, framed } of [viewportCases[3], viewportCases[5]]) {
  test(`Print Shop stays inside its screen at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await reachCard(page, 5)
    const skip = page.getByRole('button', { name: 'Skip memory' })
    await skip.click()
    await skip.click()
    await page.getByRole('button', { name: 'Open Print Shop' }).click()
    const sheet = page.getByRole('dialog', { name: 'Print Shop' })
    await expect(sheet).toBeVisible()
    const screen = framed
      ? await page.locator('.device-glass').boundingBox()
      : { x: 0, y: 0, width, height }

    const bounds = await sheet.boundingBox()
    expect(screen).not.toBeNull()
    expect(bounds).not.toBeNull()
    if (!screen || !bounds) return
    expect(bounds.x).toBeGreaterThanOrEqual(screen.x - 1)
    expect(bounds.y).toBeGreaterThanOrEqual(screen.y - 1)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(screen.x + screen.width + 1)
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(screen.y + screen.height + 1)
    await page.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(sheet).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open Print Shop' })).toBeFocused()
  })
}

const charts = [
  { nextCount: 0, selector: '.calendar-chart', label: 'calendar' },
  { nextCount: 1, selector: '.match-tile-chart', label: 'match grid' },
  { nextCount: 3, selector: '.conversation-plot', label: 'conversation chart' },
]

for (const { nextCount, selector, label } of charts) {
  test(`${label} keeps its size while Plot loads`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    let releasePlot: () => void = () => {}
    const gate = new Promise<void>((resolve) => { releasePlot = resolve })
    await page.route('**/assets/plot-*.js', async (route) => {
      await gate
      await route.continue()
    })
    const chart = page.locator(selector)
    const next = page.getByRole('button', { name: 'Next card' })
    const svg = chart.locator('svg')

    try {
      await page.goto('/')
      await reachCard(page, nextCount)
      await expect(chart).toBeVisible()
      await expect(svg).toHaveCount(0)

      const chartBefore = await chart.boundingBox()
      const nextBefore = await next.boundingBox()
      releasePlot()
      await expect(svg).toBeVisible()

      const chartAfter = await chart.boundingBox()
      const nextAfter = await next.boundingBox()
      expect(chartBefore).not.toBeNull()
      expect(chartAfter).not.toBeNull()
      expect(nextBefore).not.toBeNull()
      expect(nextAfter).not.toBeNull()
      if (!chartBefore || !chartAfter || !nextBefore || !nextAfter) return
      expect(Math.abs(chartBefore.height - chartAfter.height)).toBeLessThanOrEqual(1)
      expect(Math.abs(nextBefore.y - nextAfter.y)).toBeLessThanOrEqual(1)
    } finally {
      releasePlot()
    }
  })
}

test('recap navigation stays visible below an expanded calendar', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 736 })
  await page.goto('/')
  await reachCard(page, 0)
  await expect(page.locator('.calendar-chart svg')).toBeVisible()
  await expect(page.locator('.calendar-months')).toContainText('Sep')
  await page.getByRole('button', { name: 'Explore your week' }).click()
  const viewport = await page.locator('.device-viewport').boundingBox()
  const navigation = await page.getByRole('navigation', { name: 'Recap controls' }).boundingBox()
  expect(viewport).not.toBeNull()
  expect(navigation).not.toBeNull()
  if (!viewport || !navigation) return
  expect(navigation.y + navigation.height).toBeLessThanOrEqual(viewport.y + viewport.height + 1)
  await page.getByRole('button', { name: 'Next card' }).click()
  await expect(page.getByText('The Double Take', { exact: true })).toBeVisible()
})
