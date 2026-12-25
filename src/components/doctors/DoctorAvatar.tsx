import Image from 'next/image'

const weaves = [
  ['#f2a636', '#2b2a29', 45, 9],
  ['#2b2a29', '#f2a636', 135, 14],
  ['#e8e4dd', '#2b2a29', 45, 6],
  ['#f2a636', '#fff6e6', 135, 8],
  ['#4a4744', '#e8e4dd', 45, 12],
  ['#fff1d8', '#e39420', 90, 7],
] as const

const initialsOf = (name: string) => {
  const parts = name.replace(/^Dr\.\s*/, '').split(/\s+/).filter((part) => !part.includes('.'))
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`
}

/** A real portrait where the hospital has one; otherwise initials on a woven swatch, never a stock face. */
export function DoctorAvatar({ name, slug, photo, className = 'size-20' }: { name: string; slug: string; photo: string | null; className?: string }) {
  if (photo) {
    return <Image src={photo} alt={`Portrait of ${name}`} width={125} height={155} className={`shrink-0 rounded-md object-cover object-top ${className}`} />
  }
  const hash = [...slug].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7)
  const [base, thread, angle, gap] = weaves[hash % weaves.length]
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center overflow-hidden rounded-md ${className}`}
      style={{
        backgroundColor: base,
        backgroundImage: `repeating-linear-gradient(${angle}deg, ${thread} 0 2px, transparent 2px ${gap}px), repeating-linear-gradient(${angle + 90}deg, ${thread} 0 1px, transparent 1px ${gap * 1.5}px)`,
      }}
    >
      <span className="bg-white px-2 py-1 font-display text-lg font-bold leading-none text-[#2b2a29]">{initialsOf(name)}</span>
    </span>
  )
}
