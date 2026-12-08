import { cn } from '@/lib/utils'

export function BrandMark({ inverted, compact }: { inverted?: boolean; compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-8 items-center justify-center rounded-md text-sm font-bold',
          inverted ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'bg-primary text-primary-foreground',
        )}
      >
        CV
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn('text-base font-semibold tracking-tight', inverted ? 'text-sidebar-accent-foreground' : 'text-foreground')}>
          CampusVoice
        </span>
        {!compact && (
          <span className={cn('text-xs', inverted ? 'text-sidebar-foreground/80' : 'text-muted-foreground')}>
            by The AI Whisperers
          </span>
        )}
      </span>
    </span>
  )
}

export const TAGLINE = 'Your Voice. Shared Responsibility. Meaningful Change.'
