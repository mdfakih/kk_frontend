import { encode } from 'uqr'

/** Clear border every scanner needs around a code, in modules. */
const QUIET = 4
/** Side of the free square for the logo, as a share of the code. About 6 % of the area; level H repairs 30 %. */
const HOLE = 0.24
const DARK = '#2b2a29'

export type QrDrawing = { size: number; hole: number; path: string }

/** One SVG path for all dark modules, in units of one module. Runs in a row are joined, so no hairlines show. */
export function qrDrawing(text: string): QrDrawing {
  const { size, data } = encode(text, { ecc: 'H', border: 0 })
  const rounded = Math.round(size * HOLE)
  const hole = (size - rounded) % 2 === 0 ? rounded : rounded - 1
  const from = (size - hole) / 2
  const inHole = (x: number, y: number) => x >= from && x < from + hole && y >= from && y < from + hole

  const path = data.map((row, y) => {
    const dark = row.map((cell, x) => cell && !inHole(x, y))
    const starts = dark.flatMap((on, x) => (on && !dark[x - 1] ? [x] : []))
    return starts.map((x) => {
      const stop = dark.indexOf(false, x)
      const length = (stop === -1 ? size : stop) - x
      return `M${x} ${y}h${length}v1h-${length}z`
    }).join('')
  }).join('')
  return { size, hole, path }
}

/** A complete SVG file. `logo` is drawn in the free middle and must be sized for it by the caller. */
export function qrSvg(text: string, logo: string): string {
  const { size, path } = qrDrawing(text)
  const full = size + QUIET * 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-${QUIET} -${QUIET} ${full} ${full}" shape-rendering="crispEdges"><path fill="#fff" d="M-${QUIET} -${QUIET}h${full}v${full}h-${full}z"/><path fill="${DARK}" d="${path}"/>${logo}</svg>`
}
