import { qrDrawing } from '@/lib/qr'

/** The logo's own proportions, see public/brand/mark.svg. */
const MARK_RATIO = 196 / 250
/** Leaves a little air around the logo inside its free square. */
const MARK_SHARE = 0.84

export function markBox(size: number, hole: number): { x: number; y: number; width: number; height: number } {
  const height = hole * MARK_SHARE
  const width = height * MARK_RATIO
  return { x: (size - width) / 2, y: (size - height) / 2, width, height }
}

/** Always dark on white: scanners need the contrast, whatever the theme. */
export function QrCode({ link, className = '' }: { link: string; className?: string }) {
  const { size, hole, path } = qrDrawing(link)
  return (
    <svg data-testid="qr" data-link={link} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`QR code for ${link}`} className={className} shapeRendering="crispEdges">
      <path fill="#2b2a29" d={path} />
      <image href="/brand/mark.svg" {...markBox(size, hole)} />
    </svg>
  )
}
