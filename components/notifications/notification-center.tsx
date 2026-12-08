'use client'

import { Button } from '@/components/ui/button'
import { Badge, Card, EmptyState, PageHeader, type BadgeTone } from '@/components/ui-kit'
import { useStore, useVisibleNotifications } from '@/lib/store'
import { formatDateTime } from '@/lib/format'
import type { Notification } from '@/lib/types'
import { cn } from '@/lib/utils'

const TONE: Record<Notification['type'], BadgeTone> = {
  acknowledgement: 'navy',
  assignment: 'navy',
  status: 'blue',
  commitment: 'blue',
  deadline: 'warning',
  overdue: 'danger',
  meeting: 'neutral',
  resolution: 'success',
  escalation: 'danger',
}

export function NotificationCenter() {
  const { state, dispatch } = useStore()
  const list = useVisibleNotifications()
  const role = state.role!
  const unread = list.filter((n) => !n.readBy.includes(role)).length

  return (
    <>
      <PageHeader
        title="Notifications"
        description={`${unread} unread. Delivery preferences can be changed in Settings.`}
        actions={unread > 0 && <Button variant="outline" onClick={() => dispatch({ type: 'MARK_ALL_READ' })}>Mark all as read</Button>}
      />
      {list.length === 0 ? (
        <EmptyState title="You're all caught up" />
      ) : (
        <Card>
          <ul className="divide-y divide-border">
            {list.map((n) => {
              const isUnread = !n.readBy.includes(role)
              return (
                <li key={n.id} className={cn('flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-start sm:gap-4', isUnread && 'bg-accent/5')}>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isUnread && <span className="size-2 rounded-full bg-accent" aria-label="Unread" />}
                      <p className="text-sm font-medium">{n.title}</p>
                      <Badge tone={TONE[n.type]}>{n.type}</Badge>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{n.body}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(n.at)}</p>
                  </div>
                  {isUnread && (
                    <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'MARK_READ', notificationId: n.id })}>
                      Mark read
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </>
  )
}
