import { useId } from 'react'

type ControlProps = { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined; className: string }
type Props = {
  label: string
  error?: string
  hint?: string
  optional?: string
  className?: string
  children: (props: ControlProps) => React.ReactNode
}

/** Label, hint and error wired to one control for screen readers. */
export function Field({ label, error, hint, optional, className = '', children }: Props) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label} {optional && <span className="font-normal text-soft">({optional})</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, className: 'field' })}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-[0.98rem] text-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 font-semibold text-alert">
          {error}
        </p>
      )}
    </div>
  )
}

/** Hidden from people and assistive technology; only bots fill it in. */
export function Trap({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
      <input type="text" name="kk_hp" tabIndex={-1} autoComplete="off" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}

export function Consent({ checked, onChange, error, children }: { checked: boolean; onChange: (checked: boolean) => void; error?: string; children: React.ReactNode }) {
  const id = useId()
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 py-1">
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} aria-invalid={Boolean(error)} aria-describedby={error ? id : undefined} className="mt-0.5 size-6 shrink-0 accent-[#2b2a29] dark:accent-amber" />
        <span>{children}</span>
      </label>
      {error && (
        <p id={id} className="font-semibold text-alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-md bg-alert-wash px-4 py-3 font-semibold text-alert">
      {children}
    </p>
  )
}
