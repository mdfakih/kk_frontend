import { Icon } from './Icon'

export function Stars({ value }: { value: number }) {
  return (
    <p className="flex gap-0.5" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon key={star} name="star" className={`size-5 ${star <= value ? 'fill-amber text-amber' : 'text-line'}`} />
      ))}
    </p>
  )
}
