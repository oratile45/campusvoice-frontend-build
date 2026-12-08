'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { useStore, useVisibleNotifications } from '@/lib/store'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

export function NotificationBell() {
  const { state, dispatch } = useStore()
  const items = useVisibleNotifications()
  const role = state.role!
  const unread = items.filter((n) => !n.readBy.includes(role))
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const fullHref = role === 'student' ? '/student/notifications' : '/settings#notifications'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Notifications, ${unread.length} unread`}
        className="relative rounded-md p-2 text-foreground hover:bg-muted"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread.length > 0 && (
          <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
            {unread.length}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-40 w-[22rem] max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-popover shadow-lg">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'MARK_ALL_READ' })}
              className="text-xs font-medium text-accent hover:underline disabled:opacity-50"
              disabled={unread.length === 0}
            >
              Mark all as read
            </button>
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted-foreground">No notifications yet.</li>}
            {items.slice(0, 8).map((n) => {
              const isUnread = !n.readBy.includes(role)
              return (
                <li key={n.id} className="border-b border-border last:border-0">
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'MARK_READ', notificationId: n.id })}
                    className={cn('flex w-full gap-3 px-4 py-3 text-left hover:bg-muted', isUnread && 'bg-accent/5')}
                  >
                    <span
                      aria-hidden="true"
                      className={cn('mt-1.5 size-2 shrink-0 rounded-full', isUnread ? 'bg-accent' : 'bg-transparent')}
                    />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">
                        {n.title}
                        {isUnread && <span className="sr-only"> (unread)</span>}
                      </span>
                      <span className="text-xs leading-relaxed text-muted-foreground">{n.body}</span>
                      <span className="text-xs text-muted-foreground">{formatDateTime(n.at)}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="border-t border-border px-4 py-2.5">
            <Link href={fullHref} onClick={() => setOpen(false)} className="text-sm font-medium text-accent hover:underline">
              View all and preferences
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
