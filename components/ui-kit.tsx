'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X, Info, Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DataProvenance, GrievanceStatus, PriorityLevel } from '@/lib/types'

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-lg border border-border bg-card text-card-foreground', className)} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4', className)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-pretty text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="max-w-3xl text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

const BADGE_TONES = {
  neutral: 'bg-muted text-muted-foreground border-border',
  navy: 'bg-secondary text-secondary-foreground border-secondary',
  blue: 'bg-accent/10 text-accent border-accent/20',
  success: 'bg-success/10 text-success border-success/20',
  warning: 'bg-warning/10 text-warning border-warning/25',
  danger: 'bg-destructive/10 text-destructive border-destructive/20',
} as const

export type BadgeTone = keyof typeof BADGE_TONES

export function Badge({ tone = 'neutral', className, children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium', BADGE_TONES[tone], className)}>
      {children}
    </span>
  )
}

export function statusTone(s: GrievanceStatus): BadgeTone {
  if (s === 'Resolved') return 'success'
  if (s === 'Escalated' || s === 'Reopened') return 'danger'
  if (s === 'Awaiting Stakeholder Response') return 'warning'
  if (s === 'Submitted') return 'neutral'
  if (s === 'Action in Progress' || s === 'Intervention Proposed' || s === 'Resolution Proposed') return 'blue'
  return 'navy'
}

export function StatusBadge({ status }: { status: GrievanceStatus }) {
  return <Badge tone={statusTone(status)}>{status}</Badge>
}

export function PriorityBadge({ level }: { level: PriorityLevel }) {
  const tone: BadgeTone = level === 'Immediate' ? 'danger' : level === 'High' ? 'warning' : level === 'Medium' ? 'blue' : 'neutral'
  return <Badge tone={tone}>{level}</Badge>
}

const PROVENANCE: Record<DataProvenance, { label: string; tone: BadgeTone }> = {
  synthetic: { label: 'Synthetic demo data', tone: 'neutral' },
  'verified-historical': { label: 'Verified historical evidence', tone: 'success' },
  unverified: { label: 'Unverified research record', tone: 'warning' },
  planned: { label: 'Planned functionality', tone: 'blue' },
}

export function ProvenanceBadge({ provenance }: { provenance: DataProvenance }) {
  const p = PROVENANCE[provenance]
  return <Badge tone={p.tone}>{p.label}</Badge>
}

export function StatCard({
  label,
  value,
  hint,
  tone = 'default',
  icon,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: 'default' | 'warning' | 'danger' | 'success'
  icon?: ReactNode
}) {
  const valueTone =
    tone === 'warning' ? 'text-warning' : tone === 'danger' ? 'text-destructive' : tone === 'success' ? 'text-success' : 'text-foreground'
  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <p className={cn('text-2xl font-semibold tabular-nums tracking-tight', valueTone)}>{value}</p>
      {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </Card>
  )
}

export function Notice({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: 'info' | 'warning' | 'danger' | 'success'
  title?: string
  children: ReactNode
  className?: string
}) {
  const styles = {
    info: 'border-accent/25 bg-accent/5 text-foreground',
    warning: 'border-warning/30 bg-warning/5 text-foreground',
    danger: 'border-destructive/30 bg-destructive/5 text-foreground',
    success: 'border-success/30 bg-success/5 text-foreground',
  }[tone]
  const icon = { info: 'text-accent', warning: 'text-warning', danger: 'text-destructive', success: 'text-success' }[tone]
  return (
    <div role="note" className={cn('flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed', styles, className)}>
      <Info className={cn('mt-0.5 size-4 shrink-0', icon)} aria-hidden="true" />
      <div className="flex flex-col gap-0.5">
        {title && <p className="font-medium">{title}</p>}
        <div className="text-muted-foreground">{children}</div>
      </div>
    </div>
  )
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center">
      <Inbox className="size-6 text-muted-foreground" aria-hidden="true" />
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}

const controlClass =
  'w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60'

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string
  hint?: string
  children: ReactNode
  htmlFor: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(controlClass, 'h-9 py-0', props.className)} />
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={cn(controlClass, 'leading-relaxed', props.className)} />
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(controlClass, 'h-9 py-0 pr-8', props.className)} />
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg'
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={onClose}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-lg border border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-primary/40',
        size === 'lg' ? 'max-w-3xl' : 'max-w-lg',
      )}
    >
      {open && (
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="flex flex-col gap-0.5">
              <h2 id={titleId} className="text-base font-semibold">
                {title}
              </h2>
              {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Close dialog"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="flex flex-col gap-4 overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { id: T; label: string; count?: number }[]
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-border">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            '-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium',
            value === t.id ? 'border-accent text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="rounded bg-muted px-1.5 text-xs tabular-nums">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}
