/** One-line drawings, one per speciality, on a 48 unit grid. */
const drawings: Record<string, string> = {
  'critical-care': 'M5 9h38v24H5zM18 41h12M24 33v8M9 22h7l3-7 5 13 4-9 2 3h9',
  'general-surgery': 'M7 41 27 21M27 21l5 5 8-10a6 6 0 0 0-8.500-8.500L22 16l5 5ZM7 41h14',
  orthopaedics: 'M15 28 28 15a5.500 5.500 0 1 1 9-4 5.500 5.500 0 1 1-4 9L20 33a5.500 5.500 0 1 1-9 4 5.500 5.500 0 1 1 4-9Z',
  cardiology: 'M24 41S6 30 6 17.500A9.500 9.500 0 0 1 24 13a9.500 9.500 0 0 1 18 4.500C42 30 24 41 24 41ZM6 23h11l3-6 5 11 3-5h14',
  neurology: 'M23 9a6 6 0 0 0-10 3 6 6 0 0 0-5 8 7 7 0 0 0 1 11 6.500 6.500 0 0 0 8 7 5 5 0 0 0 6-3V9ZM25 9a6 6 0 0 1 10 3 6 6 0 0 1 5 8 7 7 0 0 1-1 11 6.500 6.500 0 0 1-8 7 5 5 0 0 1-6-3M15 20a5 5 0 0 0 5 4M33 20a5 5 0 0 1-5 4M14 31a5 5 0 0 1 5-3M34 31a5 5 0 0 0-5-3',
  neurosurgery: 'M18 5h12v6H18zM17 15h14v6H17zM17 25h14v6H17zM18 35h12v6H18zM17 18h-7M31 18h7M17 28h-7M31 28h7M24 11v4M24 21v4M24 31v4',
  nephrology: 'M19 10c-8-3-13 4-13 12s5 15 11 13c5-2 2-7 1-11s6-11 1-14ZM29 10c8-3 13 4 13 12s-5 15-11 13c-5-2-2-7-1-11s-6-11-1-14ZM18 24c4 1 5 4 5 17M30 24c-4 1-5 4-5 17',
  oncosurgery: 'M14 42 29 17c3-5 1-11-5-11s-8 6-5 11l15 25M19 17c3 3 7 3 10 0',
  ent: 'M14 18a11 11 0 1 1 21 5c-2 4-6 5-6 10a7 7 0 0 1-13 3M19 19a6 6 0 1 1 11 3c-2 2-5 3-5 6',
  'vascular-surgery': 'M20 5v12c0 5-9 6-9 14v12M28 5v12c0 5 9 6 9 14v12M19 43v-9c0-4 5-5 5-9 0 4 5 5 5 9v9',
  'plastic-surgery': 'M33 42v-6h4c2 0 3-1 3-3v-5l3-2-4-7C39 11 32 5 23 5S7 12 7 21c0 6 3 9 5 12v9M22 17c3-2 6-2 8 0M22 27l3 3M29 34h5',
  dermatology: 'M5 21c5-3 8 3 13 0s8 3 13 0 7 2 12 0M5 31c5-3 8 3 13 0s8 3 13 0 7 2 12 0M5 41h38M17 31c0-9 2-17 7-24M30 31c0-7 2-13 6-18',
  psychiatry: 'M33 43v-7h4c2 0 3-1 3-3v-5l3-2-4-6C39 11 32 5 23 5S7 12 7 21c0 6 3 9 5 12v10M23 24a3 3 0 1 1 3-3 6 6 0 1 1-6-6 9 9 0 0 1 9 5',
  dental: 'M24 11c-5-4-16-4-16 7 0 8 4 10 5 17 1 5 5 8 6 2 1-5 2-8 5-8s4 3 5 8c1 6 5 3 6-2 1-7 5-9 5-17 0-11-11-11-16-7Zm0 0c2 2 5 3 7 3',
}

export function SpecialityIcon({ slug, className = 'size-12' }: { slug: string; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={drawings[slug] ?? drawings.cardiology} />
    </svg>
  )
}
