/** Measures load and scroll smoothness of the production build. Usage: node e2e/perf.mjs http://localhost:3000 [path] */
import { chromium } from '@playwright/test'

const [base = 'http://localhost:3000', path = '/'] = process.argv.slice(2)
const setups = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, dpr: 1, cpu: 1 },
  { name: 'phone, 4x slower CPU', viewport: { width: 390, height: 844 }, dpr: 2, cpu: 4 },
]
const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome', headless: false, args: ['--window-position=0,0'] })
for (const { name, viewport, dpr, cpu } of setups) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: dpr })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  await cdp.send('Network.enable')
  let bytes = 0
  const kinds = {}
  const types = new Map()
  cdp.on('Network.responseReceived', (e) => types.set(e.requestId, e.type))
  cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; const t = types.get(e.requestId); kinds[t] = Math.round(((kinds[t] ?? 0) * 1024 + e.encodedDataLength) / 1024) })
  await page.addInitScript(() => {
    window.vitals = { lcp: 0, cls: 0, blocked: 0 }
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.vitals.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.vitals.cls += e.value))).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.vitals.blocked += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true })
  })
  await page.goto(base + path, { waitUntil: 'load' })
  await page.waitForTimeout(3000)
  const load = await page.evaluate(() => window.vitals)
  const loadedBytes = bytes
  const sample = (ms, scroll) => page.evaluate(([duration, move]) => new Promise((resolve) => {
    const gaps = []; let last = performance.now(); const start = last
    const end = document.documentElement.scrollHeight - innerHeight
    const step = (now) => { gaps.push(now - last); last = now; if (move) scrollTo({ top: (end * (now - start)) / duration, behavior: 'instant' }); if (now - start < duration) requestAnimationFrame(step); else { gaps.sort((a, b) => a - b); resolve({ fps: Math.round((gaps.length / duration) * 1000), p95: +gaps[Math.floor(gaps.length * 0.95)].toFixed(1), worst: +gaps.at(-1).toFixed(1), over50ms: gaps.filter((g) => g > 50).length }) } }
    requestAnimationFrame(step)
  }), [ms, scroll])
  const hero = await sample(3000, false)
  const scroll = await sample(7000, true)
  console.log(`\n${name}\n  LCP ${Math.round(load.lcp)} ms, CLS ${load.cls.toFixed(3)}, blocked ${Math.round(load.blocked)} ms, transferred ${Math.round(loadedBytes / 1024)} KB`, kinds)
  console.log('  hero animation', hero, '\n  scroll whole page', scroll)
  await context.close()
}
await browser.close()
