import { expect, test, type Page } from '@playwright/test'
import { book, chooseFreeTime, newPhone } from './helpers'

/** Next keeps visited pages alive, so these tests move by clicking links and never reload. */
const openDoctor = async (page: Page, name: RegExp) => {
  await page.getByRole('banner').getByRole('link', { name: 'Doctors', exact: true }).click()
  await expect(page).toHaveURL(/\/doctors$/)
  await page.getByRole('main').getByRole('link', { name }).first().click()
  await expect(page).toHaveURL(/\/doctors\/[a-z-]+$/)
  await page.getByRole('link', { name: 'See free times and book' }).first().click()
}
const chosenDoctor = (page: Page) => page.getByRole('main').getByRole('complementary').getByText(/^Dr\. /)

const readPrivacyAndReturn = async (page: Page) => {
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click()
  await expect(page).toHaveURL(/privacy/)
  await page.goBack()
}

test('choosing another doctor from their page replaces the first one', async ({ page }) => {
  await page.goto('/')
  await openDoctor(page, /Zehra/)
  await expect(chosenDoctor(page)).toHaveText('Dr. Zehra Y. Kazi')
  await openDoctor(page, /Yasin/)
  await expect(chosenDoctor(page)).toHaveText('Dr. Yasin R. Kazi')
})

test('a half-filled form survives a look at another page, a finished booking does not', async ({ page }) => {
  await page.goto('/book?doctor=zehra-kazi')
  await chooseFreeTime(page)
  await page.getByLabel('Patient’s full name').fill('Careful Patient')
  await readPrivacyAndReturn(page)
  await expect(page.getByLabel('Patient’s full name')).toHaveValue('Careful Patient')

  await page.getByLabel('Mobile number').fill(newPhone())
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Book this appointment' }).click()
  await expect(page.getByTestId('reference')).toBeVisible()
  await readPrivacyAndReturn(page)
  await expect(page.getByRole('heading', { name: 'Book an appointment' })).toBeVisible()
  await expect(page.getByTestId('reference')).toHaveCount(0)
  await expect(page.getByText('Careful Patient')).toHaveCount(0)
})

test('the manage page forgets a booking once left, and tells the truth after a lost answer', async ({ page }) => {
  const phone = newPhone()
  const { reference } = await book(page, { doctor: 'hafsa-kazi', name: 'Moving Patient', phone })
  const find = async () => {
    await page.getByLabel('Reference').fill(reference)
    await page.getByLabel('Mobile number used for the booking').fill(phone)
    await page.getByRole('button', { name: 'Find my booking' }).click()
    await expect(page.getByTestId('status')).toBeVisible()
  }
  await page.getByRole('link', { name: 'Change or cancel' }).first().click()
  await find()
  await page.getByRole('button', { name: 'Find another booking' }).click()
  await expect(page.getByLabel('Reference')).toHaveValue('')
  await find()
  await readPrivacyAndReturn(page)
  await expect(page.getByLabel('Reference')).toHaveValue('')

  await find()
  const gone = { success: false, data: null, error: { code: 'NOT_FOUND', message: '' } }
  await page.route('**/api/doctors/*/availability**', (route) => route.fulfill({ status: 404, json: gone }))
  await page.getByRole('button', { name: 'Choose another time' }).click()
  await expect(page.getByText('Your present booking has not changed.')).toBeVisible()
  await page.getByRole('button', { name: 'Keep the old time' }).click()

  await page.route('**/api/appointments/cancel', async (route) => {
    await route.fetch()
    await route.abort()
  })
  await page.getByRole('button', { name: 'Cancel this booking' }).click()
  await page.getByRole('button', { name: 'Yes, cancel it' }).click()
  await expect(page.getByText('This is your booking as it stands now.')).toBeVisible()
  await expect(page.getByTestId('status')).toHaveText('Cancelled')
})
