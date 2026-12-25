/**
 * Photographs the woven heart from the running site: the picture for shared links and the one on the posters.
 * Run after a change to the hero: npm run build && npm start, then node scripts/artwork.mjs [http://localhost:3000]
 */
import { chromium } from '@playwright/test'

const base = process.argv[2] ?? 'http://localhost:3000'
const HYDRATED_AFTER_MS = 1_500
const SEWN_AFTER_MS = 4_000

/** A window with a real graphics card: the software renderer only draws a still picture. */
const browser = await chromium.launch({ channel: 'chrome', headless: false })

async function photograph({ file, width, height, scale, quality, css }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: 'light' })
  await page.goto(base)
  await page.getByLabel('Who can see me soonest?').waitFor()
  await page.waitForTimeout(HYDRATED_AFTER_MS)
  await page.addStyleTag({
    content: `header, footer, nav, main > :not(:first-child), main section:first-of-type ~ * { display: none !important }
      body { overflow: hidden } .on-amber > .wrap { min-height: ${height}px !important; align-content: center !important } .on-amber .lg\\:col-span-2 { display: none } ${css}`,
  })
  await page.waitForTimeout(SEWN_AFTER_MS)
  await page.screenshot({ path: file, type: 'jpeg', quality })
  await page.close()
}

await Promise.all([
  photograph({ file: 'src/app/opengraph-image.jpg', width: 1200, height: 630, scale: 1, quality: 86, css: '.on-amber > .wrap { width: calc(100% - 112px); padding-block: 0 !important } .t-hero { font-size: 92px !important } .on-amber .btn { display: none } .on-amber .lead::after { content: url(/brand/lockup-on-amber.svg); display: block; width: 260px; margin-top: 40px }' }),
  photograph({ file: 'public/poster-cloth.jpg', width: 1100, height: 770, scale: 2, quality: 80, css: '.on-amber > .wrap { width: 100%; padding-inline: 20px } .on-amber h1, .on-amber p, .on-amber .btn { visibility: hidden }' }),
])
await browser.close()
