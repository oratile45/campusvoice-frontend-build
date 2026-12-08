import { cn } from '@/lib/utils'

export function BarList({
  items,
  format = (n) => n.toLocaleString('en-ZA'),
  tone = 'accent',
}: {
  items: { label: string; value: number; hint?: string }[]
  format?: (n: number) => string
  tone?: 'accent' | 'primary' | 'warning'
}) {
  const sorted = [...items].sort((a, b) => b.value - a.value)
  const max = Math.max(1, ...sorted.map((i) => i.value))
  const bar = { accent: 'bg-accent', primary: 'bg-primary', warning: 'bg-warning' }[tone]
  return (
    <ul className="flex flex-col gap-3">
      {sorted.map((i) => (
        <li key={i.label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate">{i.label}</span>
            <span className="shrink-0 font-medium tabular-nums">{format(i.value)}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className={cn('h-full rounded-full', bar)} style={{ width: `${(i.value / max) * 100}%` }} />
          </div>
          {i.hint && <span className="text-xs text-muted-foreground">{i.hint}</span>}
        </li>
      ))}
    </ul>
  )
}
