import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { book, chooseFreeTime, expectNoSidewaysScroll, newPhone, signIn, signInAs } from './helpers'

const inDays = (days: number) => new Date(Date.now() + 5.5 * 3600_000 + days * 86_400_000).toISOString().slice(0, 10)

async function find(page: Page, text: string) {
  await page.getByLabel('Search by name, phone or reference').fill(text)
  // Until the answer is here, the list still shows the day.
  await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible()
  const row = page.getByTestId('appointment').filter({ hasText: text })
  await expect(row).toBeVisible()
  return row
}

test('the desk books a caller, moves, corrects and cancels the appointment', async ({ page }) => {
  const phone = newPhone()
  await signIn(page)
  await page.getByRole('link', { name: 'New appointment' }).click()
  await page.getByRole('region', { name: 'Doctor and time' }).getByLabel('Doctor').selectOption('satish-nagargoje')
  await chooseFreeTime(page)
  await expectNoSidewaysScroll(page)
  await page.getByLabel('Patient’s name').fill('Caller One')
  await page.getByLabel('Mobile number').fill(phone)
  await page.getByLabel('Note for staff').fill('Needs a wheelchair')
  await page.getByLabel('Speaks').selectOption('mr')
  await page.getByRole('button', { name: /^Book / }).click()
  await expect(page.getByRole('heading', { name: 'Caller One is booked' })).toBeVisible()
  const reference = await page.getByTestId('reference').innerText()

  // A finished booking is gone when somebody comes back for the next patient.
  await page.getByRole('link', { name: 'Appointments' }).click()
  const row = await find(page, reference)
  await expect(row).toContainText('Confirmed')
  await expect(row).toContainText('Needs a wheelchair')

  await row.getByRole('button', { name: 'More' }).click()
  await expect(row).toContainText('Booked by phone')
  const link = await row.getByRole('link', { name: 'Write on WhatsApp' }).getAttribute('href')
  expect(link).toContain(`https://wa.me/91${phone}?text=`)
  expect(decodeURIComponent(link ?? '')).toContain('अपॉइंटमेंट')

  await row.getByRole('button', { name: 'Move', exact: true }).click()
  const time = await chooseFreeTime(page, row)
  await expectNoSidewaysScroll(page)
  await row.getByRole('button', { name: /^Move to / }).click()
  await expect(page.getByText(/^Caller One now comes on /)).toContainText(time)

  await row.getByRole('button', { name: 'More' }).click()
  await row.getByRole('button', { name: 'Correct details' }).click()
  await row.getByLabel('Patient’s name').fill('Caller Renamed')
  await row.getByRole('button', { name: 'Save details' }).click()
  await expect(row).toContainText('Caller Renamed')

  page.on('dialog', (dialog) => dialog.accept())
  await row.getByRole('button', { name: 'More' }).click()
  await row.getByRole('button', { name: 'Cancel appointment' }).click()
  await expect(row).toContainText('Cancelled')
  await expect(row.getByRole('button')).toHaveCount(0)

  await page.getByRole('link', { name: 'New appointment' }).click()
  await expect(page.getByLabel('Patient’s name')).toHaveValue('')
})

test('a correction does not undo what a colleague changed meanwhile', async ({ page, browser }) => {
  const visitor = await (await browser.newContext()).newPage()
  const { reference } = await book(visitor, { doctor: 'hafsa-kazi', name: 'Two Desks', phone: newPhone() })
  const right = newPhone()
  await signIn(page)
  const row = await find(page, reference)
  await row.getByRole('button', { name: 'More' }).click()
  await row.getByRole('button', { name: 'Correct details' }).click()

  const found = (await (await page.request.get(`/api/staff/appointments?q=${reference}`)).json()).data[0]
  const colleague = await page.request.patch(`/api/staff/appointments/${found.id}/details`, { headers: { 'x-requested-with': 'kk-staff' }, data: { phone: right } })
  expect(colleague.status()).toBe(200)
  await page.getByRole('link', { name: 'Messages' }).click()
  await page.getByRole('link', { name: 'Appointments' }).click()
  await expect(row).toContainText(right)

  await row.getByLabel('Note for staff').fill('Comes with his father')
  await row.getByRole('button', { name: 'Save details' }).click()
  await expect(row).toContainText('Comes with his father')
  await expect(row).toContainText(right)
})

test('a time outside the published hours can be agreed at the desk', async ({ page }) => {
  await signIn(page, '/staff/new')
  await page.getByLabel('Doctor', { exact: true }).selectOption('ritesh-gaikwad')
  await page.getByLabel('Outside the published hours').check()
  await page.getByLabel('Day').fill(inDays(20))
  await page.getByLabel('Time', { exact: true }).selectOption('06:15')
  await page.getByLabel('At the desk').check()
  await page.getByLabel('Patient’s name').fill('Early Bird')
  await page.getByLabel('Mobile number').fill(newPhone())
  await page.getByRole('button', { name: /^Book .*6:15 AM$/ }).click()
  const reference = await page.getByTestId('reference').innerText()
  await page.getByRole('link', { name: 'Appointments' }).click()
  const row = await find(page, reference)
  await row.getByRole('button', { name: 'More' }).click()
  await expect(row).toContainText('Booked at the desk, outside the published hours')
  await expect(row).not.toContainText('Call the patient')
})

test('a doctor gets an account and sees only their own patients', async ({ page, browser }) => {
  const visitor = await (await browser.newContext()).newPage()
  const mine = await book(visitor, { doctor: 'yasin-kazi', name: 'Mine To See', phone: newPhone() })
  const other = await book(visitor, { doctor: 'zehra-kazi', name: 'Somebody Else', phone: newPhone() })

  const email = `doctor-${newPhone()}@example.test`
  await signIn(page, '/staff/accounts')
  await page.getByLabel('Role').selectOption('doctor')
  await page.getByLabel('Which doctor').selectOption('yasin-kazi')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Add account' }).click()
  const password = await page.getByTestId('new-password').innerText()
  const account = page.getByTestId('account').filter({ hasText: email })
  await expect(account).toContainText('sees the patients of')

  const doctor = await (await browser.newContext()).newPage()
  await signInAs(doctor, { email, password })
  await expect(doctor.getByRole('navigation', { name: 'Staff desk' }).getByRole('link')).toHaveText(['Appointments', 'My leave'])
  const row = await find(doctor, mine.reference)
  await expect(row.getByRole('button', { name: 'More' })).toHaveCount(0)
  await doctor.getByLabel('Search by name, phone or reference').fill(other.reference)
  await expect(doctor.getByText('No appointments here.')).toBeVisible()
  expect((await doctor.request.get('/api/staff/inbox?type=enquiry')).status()).toBe(403)

  await doctor.goto('/staff/messages')
  await expect(doctor.getByText('Your account does not include this page.')).toBeVisible()
  await doctor.getByRole('link', { name: 'My leave' }).click()
  await expect(doctor.getByRole('heading', { name: 'Your clinic hours' })).toBeVisible()

  // Own password, then the administrator switches the account off.
  await doctor.goto('/staff/account')
  await doctor.getByLabel('Present password').fill(password)
  await doctor.getByLabel('New password', { exact: true }).fill('a new longer sentence')
  await doctor.getByLabel('New password again').fill('a new longer sentence')
  await doctor.getByRole('button', { name: 'Change password' }).click()
  await expect(doctor.getByText('Password changed.')).toBeVisible()
  await account.getByRole('button', { name: 'Switch off' }).click()
  await expect(account).toContainText('switched off')
  await doctor.goto('/staff')
  await expect(doctor.getByRole('button', { name: 'Sign in' })).toBeVisible()
})

test('a scanned poster opens in its language and the desk sees where it hangs', async ({ page, browser }) => {
  const place = `lift-${newPhone()}`
  await signIn(page, '/staff/posters')
  await page.getByLabel('What should the code do?').selectOption('doctor')
  await page.getByLabel('Doctor', { exact: true }).selectOption('zehra-kazi')
  await page.getByLabel('Main language').selectOption('ur')
  await page.getByLabel('Where will it hang?').fill(place)
  await expect(page.getByText('This address works only on this computer or network.')).toBeVisible()
  const link = await page.getByTestId('poster').getByTestId('qr').getAttribute('data-link')
  expect(link).toMatch(new RegExp(`/book\\?doctor=zehra-kazi&lang=ur&at=${place}$`))

  const phone = await (await browser.newContext()).newPage()
  await phone.goto(link ?? '')
  await expect(phone.locator('[dir=rtl][lang=ur]')).toBeVisible()
  await phone.getByRole('button', { name: 'English' }).click()
  await chooseFreeTime(phone)
  await phone.getByLabel('Patient’s full name').fill('Scanned It')
  await phone.getByLabel('Mobile number').fill(newPhone())
  await phone.getByRole('checkbox').check()
  await phone.getByRole('button', { name: 'Book this appointment' }).click()
  const reference = await phone.getByTestId('reference').innerText()

  await page.reload()
  await expect(page.getByRole('row').filter({ hasText: place })).toContainText('1')
  await page.getByRole('link', { name: 'Appointments' }).click()
  const row = await find(page, reference)
  await row.getByRole('button', { name: 'More' }).click()
  await expect(row).toContainText(`Scanned the code “${place}”`)
})

test('posters download as files and print one sheet without the desk around it', async ({ page }) => {
  await signIn(page, '/staff/posters')
  for (const [button, ending] of [['Only the code, SVG', 'svg'], ['Only the code, PNG', 'png']]) {
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: button }).click()])
    expect(file.suggestedFilename()).toBe(`kazi-hospital-qr-book-poster.${ending}`)
  }
  await page.getByLabel('Website address').fill('no address')
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeDisabled()
  await page.getByLabel('Website address').fill('kazihospital.com')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.print-sheet').getByTestId('qr')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'QR posters' })).toBeHidden()

  // Other pages must print normally afterwards, although this one stays alive in the background.
  await page.emulateMedia({ media: 'screen' })
  await page.getByRole('link', { name: 'Messages' }).click()
  await expect(page.getByRole('button', { name: /^Enquiries/ })).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('button', { name: /^Enquiries/ })).toBeVisible()
})

for (const path of ['/staff', '/staff/new', '/staff/doctors', '/staff/messages', '/staff/posters', '/staff/accounts', '/staff/account']) {
  test(`${path} is sound for the desk`, async ({ page }) => {
    await signIn(page, path)
    await expect(page.locator('main').locator('h1, h2, [role=group]').first()).toBeVisible()
    await expectNoSidewaysScroll(page)
    await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' })
    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => (document.documentElement.dataset.theme = value), theme)
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${theme} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
    }
  })
}
