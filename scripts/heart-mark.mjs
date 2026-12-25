/**
 * Bakes the logo into src/assets/heart-mark.webp for the embroidery on the hero heart.
 * Red: charcoal threads, green: amber threads, blue: soft outline of both, used for shadow and roundness.
 * Run again only when public/brand/mark.svg changes: node scripts/heart-mark.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const [WIDTH, HEIGHT] = [448, 576]
const svg = readFileSync('public/brand/mark.svg', 'utf8')
const [charcoal, amber] = ['#2b2a29', '#f2a636'].map((fill) => new RegExp(`<path fill="${fill}"[^>]*? d="([^"]+)"`).exec(svg)[1])

// The figure and crosses are hairlines; as thread they need body. The clip keeps the solid K as it is.
const layer = (d, colour, extra = '') => `<path fill="${colour}" fill-rule="evenodd" d="${d}"/>${extra}`
const thicker = `<clipPath id="fine"><path d="M0 0H220V119.5H0zM0 100H41.5V200H0z"/></clipPath><path clip-path="url(#fine)" fill="none" stroke="#f00" stroke-width="2" d="${charcoal}"/>`
const image = (content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -4 228 278" width="${WIDTH}" height="${HEIGHT}" preserveAspectRatio="none">${content}</svg>`
const sharp = image(layer(charcoal, '#f00', thicker) + layer(amber, '#0f0'))
const soft = image(`<g filter="url(#b)">${layer(charcoal, '#00f', thicker.replace('#f00', '#00f'))}${layer(amber, '#00f')}</g><filter id="b"><feGaussianBlur stdDeviation="2.6"/></filter>`)

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
const data = await page.evaluate(async ({ layers, width, height }) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const context = canvas.getContext('2d')
  context.fillStyle = '#000'
  context.fillRect(0, 0, width, height)
  context.globalCompositeOperation = 'lighter'
  for (const source of layers) {
    const picture = new Image()
    picture.src = `data:image/svg+xml,${encodeURIComponent(source)}`
    await picture.decode()
    context.drawImage(picture, 0, 0, width, height)
  }
  return canvas.toDataURL('image/webp', 0.9)
}, { layers: [sharp, soft], width: WIDTH, height: HEIGHT })
await browser.close()
writeFileSync('src/assets/heart-mark.webp', Buffer.from(data.split(',')[1], 'base64'))
