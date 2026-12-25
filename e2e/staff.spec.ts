import { expect, test } from '@playwright/test'
import { lockedSite } from '../playwright.config'
import { book, newPhone, signIn } from './helpers'

test('wrong password is refused', async ({ page }) => {
  await page.goto('/staff')
  await page.getByLabel('Email').fill('desk@example.test')
  await page.getByLabel('Password').fill('not-the-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('That email and password do not match.')).toBeVisible()
})

test('the desk confirms a new booking and the patient sees it', async ({ page, browser }) => {
  const phone = newPhone()
  const { reference } = await book(page, { doctor: 'zehra-kazi', name: 'Confirm Me', phone })

  const desk = await (await browser.newContext()).newPage()
  await signIn(desk)
  await desk.getByLabel('Search by name, phone or reference').fill(reference)
  const row = desk.getByTestId('appointment').filter({ hasText: reference })
  await expect(row).toContainText('Confirm Me')
  await row.getByRole('button', { name: 'Confirm' }).click()
  await expect(row.getByText('Confirmed')).toBeVisible()

  await page.goto('/manage')
  await page.getByLabel('Reference').fill(reference)
  await page.getByLabel('Mobile number used for the booking').fill(phone)
  await page.getByRole('button', { name: 'Find my booking' }).click()
  await expect(page.getByTestId('status')).toHaveText('Confirmed by the hospital')
})

test('leave takes a doctor off the calendar and lists the patients to call', async ({ page, browser }) => {
  // Dr. Lokesh Bhama sits on Wednesdays only, and no other test books this doctor.
  const { reference } = await book(page, { doctor: 'lokesh-bhama', name: 'Please Call Me', phone: newPhone() })
  const desk = await (await browser.newContext()).newPage()
  await signIn(desk, '/staff/doctors')
  await desk.getByRole('button', { name: 'Dr. Lokesh Bhama' }).click()
  const inDays = (days: number) => new Date(Date.now() + 5.5 * 3600_000 + days * 86_400_000).toISOString().slice(0, 10)
  await desk.getByLabel('First day').fill(inDays(0))
  await desk.getByLabel('Last day').fill(inDays(40))
  await desk.getByRole('button', { name: 'Add leave' }).click()
  await expect(desk.getByText('1 booked patients need a call.')).toBeVisible()

  await desk.getByRole('link', { name: 'Appointments' }).click()
  await desk.getByRole('button', { name: /because the doctor’s hours or leave changed/ }).click()
  await expect(desk.getByTestId('appointment').filter({ hasText: reference })).toContainText('Call the patient')

  await page.goto('/book?doctor=lokesh-bhama')
  await expect(page.getByText('No free time in the next 30 days')).toBeVisible()
})

test('new clinic hours appear on the public page at once', async ({ page, browser }) => {
  await page.goto('/doctors/deepak-aiwale')
  await expect(page.getByText(/^9:30 AM to /)).toBeVisible()
  // Pages rendered by an earlier run stay in .next, so pick an hour that is not on the page yet.
  const [value, label] = (await page.getByText('to 12:45 PM').count()) ? ['12:30', '12:30 PM'] : ['12:45', '12:45 PM']

  const desk = await (await browser.newContext()).newPage()
  await signIn(desk, '/staff/doctors')
  await desk.getByRole('button', { name: 'Dr. Deepak Aiwale' }).click()
  await desk.getByLabel('Thursday until').selectOption(value)
  await desk.getByRole('button', { name: 'Save hours' }).click()
  await expect(desk.getByRole('button', { name: 'Save hours' })).toBeDisabled()

  await expect(async () => {
    await page.reload()
    await expect(page.getByText(`9:30 AM to ${label}`)).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 10_000 })
})

test('feedback is public only after approval', async ({ page, browser }) => {
  const words = `Kind nurses, clear answers ${newPhone()}`
  await page.goto('/feedback')
  await page.getByLabel('5, Excellent').check({ force: true })
  await page.getByLabel('Your name').fill('A Grateful Family')
  await page.getByLabel('What went well, and what did not?').fill(words)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Send feedback' }).click()
  await expect(page.getByText('Thank you for telling us')).toBeVisible()

  const shown = page.waitForResponse((r) => r.url().endsWith('/api/feedback'))
  await page.goto('/')
  await shown
  await expect(page.getByText(words)).toHaveCount(0)

  const desk = await (await browser.newContext()).newPage()
  await signIn(desk, '/staff/messages')
  await desk.getByRole('button', { name: /^Feedback/ }).click()
  await desk.getByTestId('message').filter({ hasText: words }).getByRole('combobox').selectOption('approved')
  await expect(async () => {
    await page.reload()
    await expect(page.getByText(words)).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 12_000 })
})

test('enquiry and job application reach the inbox', async ({ page, browser }) => {
  const [asker, nurse] = [`Asker ${newPhone()}`, `Nurse ${newPhone()}`]
  await page.goto('/contact')
  await page.getByLabel('Your name').fill(asker)
  await page.getByLabel('Mobile number').fill(newPhone())
  await page.getByLabel('Your message').fill('Is parking available?')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByText('Thank you')).toBeVisible()

  await page.goto('/careers')
  await page.getByLabel('Full name').fill(nurse)
  await page.getByLabel('Mobile number').fill(newPhone())
  await page.getByLabel('Email').fill('nurse@example.test')
  await page.getByLabel('Department').selectOption('Nursing')
  await page.getByLabel('Highest qualification').fill('B.Sc. Nursing')
  await page.getByLabel('Years of experience').fill('4')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Send application' }).click()
  await expect(page.getByText('Application received')).toBeVisible()

  const desk = await (await browser.newContext()).newPage()
  await signIn(desk, '/staff/messages')
  await expect(desk.getByTestId('message').filter({ hasText: asker })).toContainText('Is parking available?')
  await desk.getByRole('button', { name: /^Job applications/ }).click()
  await expect(desk.getByTestId('message').filter({ hasText: nurse })).toContainText('4 years of experience')
})

test('staff data needs a session', async ({ request }) => {
  for (const path of ['summary', 'appointments', 'inbox?type=enquiry', 'doctors']) {
    expect((await request.get(`/api/staff/${path}`)).status(), path).toBe(401)
  }
})

test('the locked preview opens only with the code, and refuses bookings without it', async ({ page, request }) => {
  await page.goto(`${lockedSite.url}/doctors`)
  await expect(page.getByRole('heading', { name: 'Private preview of the new website' })).toBeVisible()
  expect((await request.get(`${lockedSite.url}/api/availability/next`)).status()).toBe(403)

  await page.getByLabel('Preview code').fill('wrong')
  await page.getByRole('button', { name: 'Open the preview' }).click()
  await expect(page.getByText('That code is not right.')).toBeVisible()

  await page.getByLabel('Preview code').fill(lockedSite.passcode)
  await page.getByRole('button', { name: 'Open the preview' }).click()
  await expect(page.getByRole('heading', { name: 'Healing hands, caring hearts' })).toBeVisible()
})
