import { expect, test } from '@playwright/test'
import { book, chooseFreeTime, newPhone } from './helpers'

test('a patient finds a doctor, books, moves and cancels', async ({ page }) => {
  const phone = newPhone()
  await page.goto('/')
  await page.getByLabel('Who can see me soonest?').selectOption('dental')
  await page.getByRole('link', { name: 'Book this doctor' }).click()

  await expect(page).toHaveURL(/\/book\?doctor=(zehra|hafsa)-kazi/)
  await chooseFreeTime(page)

  await page.getByRole('button', { name: 'Book this appointment' }).click()
  await expect(page.getByText('Please fill this in.').first()).toBeVisible()
  await expect(page.getByText('We need your agreement to book.')).toBeVisible()

  await page.getByLabel('Patient’s full name').fill('Test Patient')
  await page.getByLabel('Mobile number').fill('12345')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Book this appointment' }).click()
  await expect(page.getByText('Please enter a 10-digit mobile number.')).toBeVisible()

  await page.getByLabel('Mobile number').fill(phone)
  await page.getByRole('button', { name: 'Book this appointment' }).click()
  await expect(page.getByRole('heading', { name: 'Your appointment is booked' })).toBeFocused()
  const reference = await page.getByTestId('reference').innerText()

  await page.getByRole('link', { name: 'Change or cancel' }).first().click()
  await page.getByLabel('Reference').fill(reference.toLowerCase())
  await page.getByLabel('Mobile number used for the booking').fill(`+91 ${phone}`)
  await page.getByRole('button', { name: 'Find my booking' }).click()
  await expect(page.getByTestId('status')).toHaveText('Booked')

  await page.getByRole('button', { name: 'Choose another time' }).click()
  await chooseFreeTime(page)
  await expect(page.getByText('Your appointment has been moved.')).toBeVisible()

  await page.getByRole('button', { name: 'Cancel this booking' }).click()
  await page.getByRole('button', { name: 'Yes, cancel it' }).click()
  await expect(page.getByTestId('status')).toHaveText('Cancelled')
})

test('a time taken by someone else while the form is open is explained, not lost', async ({ page, context }) => {
  await page.goto('/book?doctor=yasin-kazi')
  const time = await chooseFreeTime(page)
  await page.getByLabel('Patient’s full name').fill('Second Patient')
  await page.getByLabel('Mobile number').fill(newPhone())
  await page.getByRole('checkbox').check()

  // Another person books exactly this slot first.
  await page.route('**/api/appointments', async (route) => {
    const body = route.request().postDataJSON()
    await context.request.post('/api/appointments', { data: { ...body, requestId: crypto.randomUUID(), patientName: 'First Patient', phone: newPhone() } })
    await route.continue()
  })
  await page.getByRole('button', { name: 'Book this appointment' }).click()

  await expect(page.getByText('Someone just took that time. Please choose another.')).toBeVisible()
  await expect(page.getByRole('button', { name: time, exact: true })).toBeDisabled()
  await page.unroute('**/api/appointments')
  await chooseFreeTime(page)
  await expect(page.getByLabel('Patient’s full name')).toHaveValue('Second Patient')
})

test('a retry after a lost answer returns the same booking', async ({ page }) => {
  await page.goto('/book?doctor=hafsa-kazi')
  await chooseFreeTime(page)
  await page.getByLabel('Patient’s full name').fill('Patient On Slow Network')
  await page.getByLabel('Mobile number').fill(newPhone())
  await page.getByRole('checkbox').check()

  let saved = ''
  await page.route('**/api/appointments', async (route) => {
    const answer = await route.fetch()
    saved = (await answer.json()).data.reference
    await route.abort()
  })
  await page.getByRole('button', { name: 'Book this appointment' }).click()
  await expect(page.getByText('We could not confirm your booking.')).toBeVisible()

  // Until we know, nothing may change: another time or number would make a second booking.
  await expect(page.getByLabel('Mobile number')).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Change' }).first()).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Time', exact: true })).toBeDisabled()

  await page.unroute('**/api/appointments')
  await page.getByRole('button', { name: 'Book this appointment' }).click()
  await expect(page.getByTestId('reference')).toHaveText(saved)
})

test('booking works in Hindi, Marathi and Urdu', async ({ page }) => {
  await page.goto('/book')
  for (const [language, title, direction] of [['हिन्दी', 'अपॉइंटमेंट बुक करें', 'ltr'], ['मराठी', 'अपॉइंटमेंट बुक करा', 'ltr'], ['اردو', 'اپائنٹمنٹ بک کریں', 'rtl']] as const) {
    await page.getByRole('button', { name: language }).click()
    const heading = page.getByRole('heading', { name: title })
    await expect(heading).toBeVisible()
    expect(await heading.evaluate((el) => getComputedStyle(el).direction)).toBe(direction)
  }
  await page.getByRole('button', { name: /Zehra/ }).click()
  await chooseFreeTime(page)
  await page.getByLabel('مریض کا پورا نام').fill('مریض')
  await page.getByLabel('موبائل نمبر').fill('۹۸۷۶۵۴۳۲۱۰')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'یہ اپائنٹمنٹ بک کریں' }).click()
  await expect(page.getByTestId('reference')).toHaveText(/^KK-/)
})

test('an on-call doctor is offered by phone only', async ({ page }) => {
  await page.goto('/book?speciality=vascular-surgery')
  await expect(page.getByRole('link', { name: /Ritesh Gaikwad/ })).toHaveAttribute('href', 'tel:+912522236246')
})

test('a wrong reference and a wrong number get the same answer', async ({ page }) => {
  const phone = newPhone()
  const { reference } = await book(page, { doctor: 'zehra-kazi', name: 'Test Patient', phone })
  for (const [ref, number] of [[reference, newPhone()], ['KK-222222', phone]]) {
    await page.goto('/manage')
    await page.getByLabel('Reference').fill(ref)
    await page.getByLabel('Mobile number used for the booking').fill(number)
    await page.getByRole('button', { name: 'Find my booking' }).click()
    await expect(page.getByText('No booking matches that reference and mobile number.')).toBeVisible()
  }
})
