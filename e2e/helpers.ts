import { expect, type Locator, type Page } from '@playwright/test'
import { staff } from '../playwright.config'

let counter = 0
/** A different valid mobile number each time, so the three-bookings-per-number rule never interferes. */
export const newPhone = () => `9${String(process.pid % 1000).padStart(3, '0')}${String(Date.now() % 10_000).padStart(4, '0')}${String(counter++ % 100).padStart(2, '0')}`

const randomOf = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)]

/** Tests run side by side, so each takes a random day and time instead of the first free one. */
export async function chooseFreeTime(page: Page, within: Locator = page.getByRole('main')) {
  const days = within.locator('[role=group][aria-label] button:enabled:visible').filter({ hasText: /\d/ })
  await expect(days.first()).toBeVisible()
  await randomOf(await days.all()).click()
  const slots = within.getByRole('group').getByRole('button', { name: /^\d{1,2}:\d{2} (AM|PM)$/ })
  await expect(slots.first()).toBeVisible()
  const enabled = await slots.evaluateAll((all) => all.flatMap((el, i) => ((el as HTMLButtonElement).disabled ? [] : [i])))
  const slot = slots.nth(randomOf(enabled))
  const label = await slot.innerText()
  await slot.click()
  return label
}

/** Nothing may stick out sideways, at the present width and on a small phone. */
export async function expectNoSidewaysScroll(page: Page) {
  const present = page.viewportSize() ?? { width: 1440, height: 900 }
  for (const width of [present.width, 320]) {
    await page.setViewportSize({ width, height: 800 })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0)
  }
  await page.setViewportSize(present)
}

export async function book(page: Page, { doctor, name, phone }: { doctor: string; name: string; phone: string }) {
  await page.goto(`/book?doctor=${doctor}`)
  const time = await chooseFreeTime(page)
  await page.getByLabel('Patient’s full name').fill(name)
  await page.getByLabel('Mobile number').fill(phone)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Book this appointment' }).click()
  const reference = page.getByTestId('reference')
  await expect(reference).toHaveText(/^KK-[2-9A-HJKMNP-Z]{6}$/)
  return { reference: await reference.innerText(), time }
}

export async function signInAs(page: Page, who: { email: string; password: string }, path = '/staff') {
  await page.goto(path)
  await page.getByLabel('Email').fill(who.email)
  await page.getByLabel('Password').fill(who.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
}

export const signIn = (page: Page, path = '/staff') => signInAs(page, staff, path)
