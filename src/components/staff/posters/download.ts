import { qrDrawing, qrSvg } from '@/lib/qr'
import { markBox } from './QrCode'

const PNG_PIXELS = 1600

/** The logo's drawing itself, so the file needs nothing from the website. */
async function logoFor(link: string): Promise<string> {
  const response = await fetch('/brand/mark.svg')
  if (!response.ok) throw new Error('The logo did not load')
  const { size, hole } = qrDrawing(link)
  const { x, y, width, height } = markBox(size, hole)
  return (await response.text()).replace('<svg', `<svg x="${x}" y="${y}" width="${width}" height="${height}" shape-rendering="auto"`)
}

async function toPng(svg: Blob): Promise<Blob> {
  const url = URL.createObjectURL(svg)
  try {
    const picture = new Image(PNG_PIXELS, PNG_PIXELS)
    picture.src = url
    await picture.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: PNG_PIXELS, height: PNG_PIXELS })
    canvas.getContext('2d')?.drawImage(picture, 0, 0, PNG_PIXELS, PNG_PIXELS)
    return await new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/png'))
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function downloadCode(link: string, name: string, kind: 'svg' | 'png'): Promise<void> {
  const svg = new Blob([qrSvg(link, await logoFor(link))], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(kind === 'svg' ? svg : await toPng(svg))
  Object.assign(document.createElement('a'), { href: url, download: `${name}.${kind}` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
