import { Lock } from 'lucide-react'
import { Badge, statusTone } from '@/components/ui-kit'
import { formatDateTime } from '@/lib/format'
import type { CaseTimeline as TimelineEntry, Visibility } from '@/lib/types'
import { cn } from '@/lib/utils'

const DOT: Record<string, string> = {
  success: 'bg-success',
  danger: 'bg-destructive',
  warning: 'bg-warning',
  blue: 'bg-accent',
  navy: 'bg-primary',
  neutral: 'bg-muted-foreground',
}

const VIS_LABEL: Record<Visibility, string> = {
  public: 'Public update',
  student: 'Student & stakeholders',
  stakeholders: 'Stakeholders only',
  restricted: 'Restricted',
}

export function CaseTimeline({ entries, showVisibility }: { entries: TimelineEntry[]; showVisibility?: boolean }) {
  const sorted = [...entries].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <ol className="flex flex-col">
      {sorted.map((t, i) => (
        <li key={t.id} className="relative flex gap-4 pb-5 last:pb-0">
          {i < sorted.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-4 h-full w-px bg-border" />}
          <span
            aria-hidden="true"
            className={cn('relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-card', t.status ? DOT[statusTone(t.status)] : 'bg-input')}
          />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium">{t.title}</p>
              {t.status && t.status !== t.title && <Badge tone={statusTone(t.status)}>{t.status}</Badge>}
              {showVisibility && (
                <Badge tone={t.visibility === 'restricted' ? 'warning' : 'neutral'}>
                  {t.visibility === 'restricted' && <Lock className="size-3" aria-hidden="true" />}
                  {VIS_LABEL[t.visibility]}
                </Badge>
              )}
            </div>
            {t.detail && <p className="text-sm leading-relaxed text-muted-foreground">{t.detail}</p>}
            <p className="text-xs text-muted-foreground">
              {t.actor} · <time dateTime={t.at}>{formatDateTime(t.at)}</time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
