import { Poster, PosterCard, type PosterContent } from './Poster'
import { CARDS_PER_SHEET, type PaperSize } from './sizes'

/** One sheet of paper: a poster, or eight cards with lines to cut along. */
export function PosterSheet({ size, content }: { size: PaperSize; content: PosterContent }) {
  if (size.id !== 'cards') {
    return <div className="@container size-full"><Poster {...content} /></div>
  }
  return (
    <div className="grid size-full grid-cols-2 grid-rows-4 bg-white">
      {Array.from({ length: CARDS_PER_SHEET }, (_, i) => (
        <div key={i} className="@container min-h-0 border-[0.5px] border-dashed border-[#999]"><PosterCard {...content} /></div>
      ))}
    </div>
  )
}
