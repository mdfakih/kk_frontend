'use client'

import { useEffect, useRef } from 'react'
import mark from '@/assets/heart-mark.webp'
import { clothColours } from './colours'
import { ClothRenderer } from './renderer'

const SLOW_FRAME_MS = 24
// Judge after 45 frames, or sooner on a device so slow that 45 frames would take seconds.
const SAMPLE_FRAMES = 45
const SAMPLE_MS = 750
const MIN_FRAMES = 4
const STACKED_BELOW = 900

const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

/** Runs the cloth on a compiled renderer and returns the function that stops it. */
function weave(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  heartRef: React.RefObject<HTMLElement | null>,
  renderer: ClothRenderer,
) {
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches || memory <= 1 || !renderer.accelerated
  let ratio = Math.min(devicePixelRatio || 1, 1.75)
  let visible = true
  let frame = 0
  let clock = 0
  let last = 0
  let sampled = 0
  let sampledMs = 0
  let slowFrames = 0

  const measure = () => {
    const box = host.getBoundingClientRect()
    const heart = heartRef.current?.getBoundingClientRect()
    if (!heart || box.width === 0) return
    renderer.resize(
      {
        width: box.width,
        height: box.height,
        heartX: heart.left - box.left + heart.width / 2,
        heartY: heart.top - box.top + heart.height / 2,
        heartSize: Math.min(heart.width, heart.height),
        stacked: box.width < STACKED_BELOW,
      },
      ratio,
    )
    if (still) renderer.draw(0, true)
  }

  const watchSpeed = (elapsed: number) => {
    sampled += 1
    sampledMs += elapsed
    if (elapsed > SLOW_FRAME_MS) slowFrames += 1
    if (sampled < MIN_FRAMES || (sampled < SAMPLE_FRAMES && sampledMs < SAMPLE_MS)) return
    // Counting slow frames instead of averaging, so one hiccup does not cost the animation.
    const tooSlow = slowFrames > sampled / 2
    sampled = 0
    sampledMs = 0
    slowFrames = 0
    if (!tooSlow) return
    if (ratio > 1) {
      ratio = 1
      measure()
    } else {
      still = true
      renderer.draw(0, true)
    }
  }

  const tick = (now: number) => {
    const elapsed = last ? now - last : 16
    last = now
    clock += Math.min(elapsed, 50) / 1000
    renderer.draw(clock)
    watchSpeed(elapsed)
    if (visible && !still && !document.hidden) frame = requestAnimationFrame(tick)
  }
  const play = () => {
    cancelAnimationFrame(frame)
    last = 0
    if (visible && !still && !document.hidden) frame = requestAnimationFrame(tick)
  }

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || still) return
    const box = host.getBoundingClientRect()
    renderer.moveTouch(event.clientX - box.left, event.clientY - box.top, true)
  }
  const onLeave = () => renderer.moveTouch(0, 0, false)

  /** Phones may take the graphics memory back; the plain field behind the canvas takes over. */
  const onLost = () => {
    still = true
    visible = false
    cancelAnimationFrame(frame)
    canvas.style.opacity = '0'
  }

  const sizes = new ResizeObserver(measure)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    play()
  })
  const themes = new MutationObserver(() => {
    renderer.setColours(clothColours[currentTheme()])
    if (still) renderer.draw(0, true)
  })

  measure()
  canvas.style.opacity = '1'
  play()
  renderer.addLogo(mark.src).then(
    () => still && renderer.draw(0, true),
    () => undefined, // Left the page, or the graphics driver refused: the heart is complete without it.
  )
  sizes.observe(host)
  seen.observe(host)
  themes.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  document.addEventListener('visibilitychange', play)
  host.addEventListener('pointermove', onPointer, { passive: true })
  host.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('webglcontextlost', onLost)

  return () => {
    cancelAnimationFrame(frame)
    sizes.disconnect()
    seen.disconnect()
    themes.disconnect()
    document.removeEventListener('visibilitychange', play)
    host.removeEventListener('pointermove', onPointer)
    host.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('webglcontextlost', onLost)
  }
}

/**
 * Hero background. Steps quality down when frames run long, and ends as a still picture on devices
 * that cannot keep up. Stops completely when off screen or in a background tab.
 */
export function HeartCloth({ heartRef }: { heartRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return

    let renderer: ClothRenderer | undefined
    let stop: (() => void) | undefined
    let left = false
    const start = async () => {
      try {
        renderer = new ClothRenderer(canvas, clothColours[currentTheme()])
        await renderer.ready()
      } catch {
        return // The plain amber field behind the canvas stays as it is.
      }
      if (!left) stop = weave(canvas, host, heartRef, renderer)
    }
    void start()

    return () => {
      left = true
      stop?.()
      renderer?.dispose()
    }
  }, [heartRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 size-full opacity-0 transition-opacity duration-700"
    />
  )
}
