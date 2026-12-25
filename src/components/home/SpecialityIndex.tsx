import Link from 'next/link'
import { SpecialityIcon } from '@/components/ui/SpecialityIcon'
import { copyFor } from '@/content/specialities'
import type { Directory } from '@/lib/api/types'

export function SpecialityIndex({ directory }: { directory: Directory }) {
  return (
    <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-10">
      {directory.specialities.map((speciality) => (
        <li key={speciality.slug} className="border-b border-line">
          <Link href={`/specialities/${speciality.slug}`} className="group relative isolate flex items-center gap-5 overflow-hidden py-5 pr-4 transition-colors duration-300 hover:text-[#2b2a29] focus-visible:text-[#2b2a29]">
            <span aria-hidden="true" className="absolute inset-0 -z-10 origin-left scale-x-0 bg-amber transition-transform duration-400 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
            <SpecialityIcon slug={speciality.slug} className="size-13 text-amber-ink transition-[color,translate] duration-300 group-hover:translate-x-3 group-hover:text-[#2b2a29] group-focus-visible:translate-x-3 group-focus-visible:text-[#2b2a29]" />
            <span className="transition-transform duration-300 group-hover:translate-x-3 group-focus-visible:translate-x-3">
              <span className="block font-display text-2xl font-semibold leading-tight">{speciality.name}</span>
              <span className="mt-0.5 block leading-snug text-soft group-hover:text-[#2b2a29] group-focus-visible:text-[#2b2a29]">{copyFor(speciality.slug)?.line}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
