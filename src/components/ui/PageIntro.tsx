export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="wrap grid items-end gap-x-12 gap-y-5 pb-10 pt-12 lg:grid-cols-[1.5fr_1fr] lg:pb-14 lg:pt-20">
      <h1 className="t-1 pop">{title}</h1>
      {children && <div className="lead text-soft">{children}</div>}
    </div>
  )
}
