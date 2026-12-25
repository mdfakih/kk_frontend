import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectNoSidewaysScroll } from './helpers'

const pages = ['/', '/doctors', '/doctors/yasin-kazi', '/doctors/ritesh-gaikwad', '/specialities', '/specialities/cardiology', '/specialities/dental', '/book', '/manage', '/symptoms', '/emergency', '/health-checks', '/patients', '/careers', '/contact', '/about', '/feedback', '/privacy', '/staff']

for (const path of pages) {
  test(`${path} is sound`, async ({ page }) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      // A signed-out visitor to /staff is answered with 401 by design; the browser logs that itself.
      if (message.type() === 'error' && !(path === '/staff' && message.text().includes('401'))) problems.push(message.text())
    })
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page).toHaveTitle(/Kazi|Bhiwandi/)

    await expectNoSidewaysScroll(page)

    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => (document.documentElement.dataset.theme = value), theme)
      // Judge the finished page, not a frame halfway through a scroll effect.
      await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' })
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${theme} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
    }
    expect(problems).toEqual([])
  })
}

test('old addresses lead to the new pages', async ({ request }) => {
  for (const [from, to] of [['/find-a-doctor/', '/doctors'], ['/our-location/', '/contact'], ['/about-us/', '/about'], ['/services/critical-care/', '/specialities/critical-care']]) {
    expect(new URL((await request.get(from)).url()).pathname, from).toBe(to)
  }
})

test('unknown address gives a helpful 404', async ({ page }) => {
  expect((await page.goto('/no-such-page'))?.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Find a doctor' }).first()).toBeVisible()
})

test('symptom guide sends danger signs to emergency', async ({ page }) => {
  await page.goto('/symptoms')
  await page.getByRole('button', { name: 'Chest pain or pressure right now' }).click()
  await expect(page.getByText('This needs emergency care now')).toBeVisible()
  await page.getByLabel('What is troubling you?').fill('ghutna')
  await page.getByRole('button', { name: 'Knee, hip or shoulder pain' }).click()
  await page.getByRole('link', { name: 'See free times' }).click()
  await expect(page.locator('#speciality')).toHaveValue('orthopaedics')
})

test('theme choice survives a reload', async ({ page }) => {
  await page.goto('/about')
  const root = page.locator('html')
  const before = await root.getAttribute('data-theme')
  await page.getByRole('button', { name: 'Switch between light and dark' }).click()
  const after = before === 'dark' ? 'light' : 'dark'
  await expect(root).toHaveAttribute('data-theme', after)
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', after)
})

test('preview is hidden from search engines and carries security headers', async ({ request }) => {
  const headers = (await request.get('/')).headers()
  expect(headers['x-robots-tag']).toContain('noindex')
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /')
})
