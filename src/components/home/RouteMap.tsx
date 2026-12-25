'use client'

import { useEffect, useRef, useState } from 'react'

const roads = ['M285 0V730', 'M285 190 Q300 168 330 172 L440 184 C560 200 590 400 705 410', 'M20 262 262 236 Q285 233 285 210', 'M165 850 285 765 1078 118', 'M790 95 1078 318', 'M610 530 720 730 830 910', 'M560 850 875 600']
const route = 'M165 850 285 765 V270 Q285 246 262 249 L120 264'

const places: readonly [label: string, x: number, y: number, anchor?: 'start' | 'end' | 'middle'][] = [
  ['Shivaji Chowk', 312, 40], ['Dhange Hospital', 256, 150, 'end'], ['Mandai', 380, 150], ['Rais High School', 312, 470], ['BSNL Exchange', 256, 560, 'end'],
  ['Dhamankar Naka', 340, 790], ['Kalyan Naka', 640, 440, 'end'], ['BNCMC', 725, 355, 'end'], ['V P Naka', 965, 175, 'end'], ['Sai Baba Temple', 720, 610],
  ['To Thane and Mumbai', 150, 895, 'start'], ['To Nashik', 895, 590], ['To Kalyan', 850, 880],
]

/** Redrawn from the landmark map the hospital used on its earlier website. Not to scale. */
export function RouteMap() {
  const ref = useRef<SVGSVGElement>(null)
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setDrawn(true), { threshold: 0.35 })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  return (
    <figure>
      <svg ref={ref} viewBox="0 0 1078 910" role="img" aria-label="Landmark map. From Dhamankar Naka go north past BSNL Exchange, then turn left at Dhange Hospital. The hospital is opposite Hindustani Masjid." className="w-full rounded-md bg-panel">
        {roads.map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--line)" strokeWidth="38" strokeLinejoin="round" />
        ))}
        {roads.map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--ground)" strokeWidth="32" strokeLinejoin="round" />
        ))}
        <path d={route} pathLength={1} fill="none" stroke="#f2a636" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={drawn ? 0 : 1} className="transition-[stroke-dashoffset] duration-[2200ms] ease-in-out" />
        {places.map(([label, x, y, anchor]) => (
          <text key={label} x={x} y={y} textAnchor={anchor} fill="var(--soft)" className="font-body text-[25px]">
            {label}
          </text>
        ))}
        <text x="120" y="205" textAnchor="middle" fill="var(--ink)" className="font-body text-[25px] font-semibold">Hindustani Masjid</text>
        <g transform="translate(24 290)">
          <rect width="208" height="92" rx="6" fill="#f2a636" />
          <path d="M84 2 96-18l12 20Z" fill="#f2a636" />
          <text x="104" y="40" textAnchor="middle" fill="#2b2a29" className="font-display text-[30px] font-bold">Kazi Hospital</text>
          <text x="104" y="71" textAnchor="middle" fill="#2b2a29" className="font-body text-[23px]">Bhusar Mohalla</text>
        </g>
      </svg>
      <figcaption className="mt-3 text-[0.98rem] text-soft">
        From Dhamankar Naka, go past BSNL Exchange and turn left near Dhange Hospital. We are opposite Hindustani Masjid. Not to scale.
      </figcaption>
    </figure>
  )
}
