import { fontOf } from '@/components/booking/language'
import { posterCopy } from '@/content/i18n/poster'
import { languages, type Lang } from '@/content/i18n/types'
import type { PosterTarget } from '@/lib/poster'
import { site } from '@/lib/site'
import { QrCode } from './QrCode'

/* eslint-disable @next/next/no-img-element -- printed at full size, the image optimiser would only shrink them */

export type PosterContent = {
  target: PosterTarget
  /** Name of the doctor or speciality; it becomes the headline. */
  name: string | null
  link: string
  lang: Lang
  /** Without the large coloured areas, for office printers. */
  saveInk: boolean
}

const HEAD_SIZES = [[16, 10.4], [24, 8.6], [34, 7.3], [Infinity, 6.3]] as const
/** Indian scripts have marks above and below the line, so they need more height and a little less size. */
const isTall = (lang: Lang) => lang !== 'en'

function typeface(lang: Lang): React.CSSProperties | undefined {
  const font = fontOf(lang)
  return font ? { fontFamily: `var(--font-anek-latin), ${font}` } : undefined
}

function headSize(text: string, lang: Lang): string {
  const size = HEAD_SIZES.find(([longest]) => text.length <= longest)?.[1] ?? 6.3
  return `${size * (isTall(lang) ? 0.92 : 1)}cqw`
}

const readable = (link: string) => link.replace(/^https?:\/\//, '').replace(/\?.*$/, '')

/** One wall poster. Everything is measured in cqw, so the same layout fills A5, A4 and A3. */
export function Poster({ target, name, link, lang, saveInk }: PosterContent) {
  const copy = posterCopy[lang]
  const { head, line } = copy.titles[target]
  const [big, small] = name ? [name, head] : [head, line]
  const others = languages.filter((language) => language.id !== lang)
  const { dir } = languages.find((language) => language.id === lang) ?? languages[0]
  const paper = saveInk ? 'bg-white text-[#2b2a29]' : 'bg-[#f2a636] text-[#2b2a29]'

  return (
    <div className="print-exact flex size-full flex-col overflow-hidden bg-white font-display text-[#2b2a29]" lang={lang} style={typeface(lang)}>
      <div className={`relative h-[58cqw] shrink-0 overflow-hidden ${paper}`}>
        {saveInk ? (
          <img src="/brand/logo.svg" alt="" className="absolute right-[5cqw] top-[16cqw] h-auto w-[34cqw]" />
        ) : (
          <img src="/poster-cloth.jpg" alt="" className="absolute inset-x-0 top-0 w-full" />
        )}
        <div dir={dir} className={`absolute inset-y-0 flex flex-col ${dir === 'rtl' ? 'left-[4cqw] w-[47cqw]' : 'left-[6cqw] w-[50cqw]'} justify-center gap-[2.4cqw]`}>
          <p className="font-bold tracking-[-0.02em] [text-wrap:balance]" style={{ fontSize: headSize(big, lang), lineHeight: isTall(lang) && !name ? 1.18 : 0.98 }}><bdi>{big}</bdi></p>
          <p className="text-[3.7cqw] font-semibold leading-[1.3]">{small}</p>
        </div>
      </div>
      <div className="selvedge h-[2cqw]! shrink-0 bg-[length:100%_1cqw]!" style={saveInk ? { backgroundColor: '#fff' } : undefined} />
      <div dir={dir} className="flex min-h-0 flex-1 items-center gap-[6cqw] px-[6cqw]">
        <div className="shrink-0 text-center">
          <QrCode link={link} className="size-[43cqw]" />
          <p dir="ltr" className="mt-[1.4cqw] text-[2.3cqw] font-medium leading-none">{readable(link)}</p>
        </div>
        <ol className="grid gap-[4cqw]">
          {copy.steps.map((step, index) => (
            <li key={step} className="flex items-start gap-[2.6cqw] text-[4.2cqw] font-semibold leading-[1.22]">
              <span className="num w-[4.6cqw] shrink-0 text-[8cqw] font-bold leading-[0.85] text-[#8f5400]">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <div className="grid shrink-0 grid-cols-3 border-t-[0.25cqw] border-[#dedbd6]">
        {others.map((language) => (
          <p key={language.id} lang={language.id} dir={language.dir} style={typeface(language.id)} className="flex min-h-[12cqw] items-center justify-center border-[#dedbd6] px-[2.5cqw] py-[1.6cqw] text-center text-[2.9cqw] font-semibold leading-[1.3] not-last:border-r-[0.25cqw]">
            {posterCopy[language.id].titles[target].head}
          </p>
        ))}
      </div>
      <div className={`flex shrink-0 items-center justify-between gap-[4cqw] px-[6cqw] py-[3cqw] ${saveInk ? 'border-t-[0.25cqw] border-[#2b2a29]' : 'bg-[#2b2a29] text-white'}`}>
        <img src={saveInk ? '/brand/lockup.svg' : '/brand/lockup-on-dark.svg'} alt={site.name} className="h-[12cqw] w-auto" />
        <div dir={dir} className="text-end">
          <p className="text-[2.6cqw] leading-[1.3]">{copy.noPhone}</p>
          <p dir="ltr" className={`num text-[6.4cqw] font-bold leading-none ${dir === 'rtl' ? 'text-left' : 'text-right'}`}>{site.phone.label}</p>
        </div>
      </div>
    </div>
  )
}

/** Small card to hand out or to stick on a file or a prescription. */
export function PosterCard({ target, name, link, lang }: PosterContent) {
  const copy = posterCopy[lang]
  const { head } = copy.titles[target]
  const { dir } = languages.find((language) => language.id === lang) ?? languages[0]
  return (
    <div className="print-exact flex size-full flex-col overflow-hidden bg-white font-display text-[#2b2a29]" lang={lang} style={typeface(lang)}>
      <div dir={dir} className="flex min-h-0 flex-1 items-center gap-[5cqw] px-[5cqw]">
        <QrCode link={link} className="size-[47cqw] shrink-0" />
        <div className="grid min-w-0 content-center gap-[3cqw]">
          {name && <p className="text-[6cqw] font-bold leading-[1.02]"><bdi>{name}</bdi></p>}
          <p className={`font-bold leading-[1.18] ${name ? 'text-[4.6cqw]' : 'text-[6.6cqw]'}`}>{head}</p>
          <p dir="ltr" className={`num text-[5.8cqw] font-bold leading-none ${dir === 'rtl' ? 'text-right' : ''}`}>{site.phone.label}</p>
          <img src="/brand/lockup.svg" alt={site.name} className="h-[14cqw] w-auto" />
        </div>
      </div>
      <div className="selvedge h-[3cqw]! shrink-0 bg-[length:100%_1.5cqw]!" />
    </div>
  )
}
