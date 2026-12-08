'use client'

import Link from 'next/link'
import { ArrowRight, Bell, Folder, Lock, MessageSquare, Scale, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, EmptyState, PageHeader, StatCard, StatusBadge } from '@/components/ui-kit'
import { useStore, useStudentGrievances, useVisibleNotifications } from '@/lib/store'
import { formatDate, formatDateTime } from '@/lib/format'
import { ROLES } from '@/lib/roles'

const QUICK = [
  { href: '/student/report', icon: MessageSquare, title: 'Report a concern', body: 'Describe what is happening in your own words.' },
  { href: '/student/concerns', icon: Folder, title: 'My concerns', body: 'Track progress and confirm resolution.' },
  { href: '/student/community', icon: Users, title: 'Community concerns', body: 'See shared concerns and indicate you are affected.' },
  { href: '/student/support', icon: Lock, title: 'Confidential assistance', body: 'Private, specialist-handled support.' },
  { href: '/student/support#rights', icon: Scale, title: 'Rights & awareness', body: 'Your rights, privacy and peaceful protest.' },
  { href: '/student/notifications', icon: Bell, title: 'Notifications', body: 'Updates from offices handling your case.' },
]

export default function StudentDashboard() {
  const { state } = useStore()
  const mine = useStudentGrievances()
  const notifications = useVisibleNotifications()
  const active = mine.filter((g) => g.status !== 'Resolved')
  const awaiting = mine.filter((g) => g.status === 'Awaiting Stakeholder Response' || g.assignments.some((a) => !a.acknowledged))
  const resolved = mine.filter((g) => g.status === 'Resolved')
  const updates = mine
    .flatMap((g) => g.timeline.filter((t) => t.actor !== 'Student').map((t) => ({ ...t, ref: g.reference, gid: g.id })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 5)
  const firstName = ROLES.student.demoUser.split(' ')[0]

  return (
    <>
      <PageHeader
        title={`Sawubona, ${firstName}`}
        description="Here is where your concerns stand. Raise something new any time — you don't need to know which office handles it."
        actions={
          <Button render={<Link href="/student/report" />}>
            <MessageSquare aria-hidden="true" />
            Report a concern
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active concerns" value={active.length} />
        <StatCard label="Awaiting a response" value={awaiting.length} tone={awaiting.length ? 'warning' : 'default'} />
        <StatCard label="Resolved" value={resolved.length} tone="success" />
        <StatCard label="Recent stakeholder updates" value={updates.length} hint={`${notifications.filter((n) => !n.readBy.includes('student')).length} unread notifications`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="My concerns"
            action={
              <Link href="/student/concerns" className="text-sm font-medium text-accent hover:underline">
                View all
              </Link>
            }
          />
          {mine.length === 0 ? (
            <div className="p-5">
              <EmptyState title="No concerns yet" description="When you report a concern, it will appear here." />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {mine.slice(0, 4).map((g) => (
                <li key={g.id}>
                  <Link href={`/student/concerns/${g.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3.5 hover:bg-muted">
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{g.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {g.reference} · submitted {formatDate(g.submittedAt)}
                      </span>
                    </div>
                    <StatusBadge status={g.status} />
                    <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Recent stakeholder updates" />
          <ul className="flex flex-col divide-y divide-border">
            {updates.length === 0 && <li className="px-5 py-4 text-sm text-muted-foreground">No updates yet.</li>}
            {updates.map((u) => (
              <li key={u.id} className="flex flex-col gap-0.5 px-5 py-3">
                <Link href={`/student/concerns/${u.gid}`} className="text-sm font-medium hover:underline">
                  {u.title}
                </Link>
                {u.detail && <p className="text-xs leading-relaxed text-muted-foreground">{u.detail}</p>}
                <p className="text-xs text-muted-foreground">
                  {u.ref} · {u.actor} · {formatDateTime(u.at)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="mt-8 pb-3 text-sm font-semibold">Where would you like to go?</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK.map((q) => (
          <Link key={q.href} href={q.href} className="flex gap-3 rounded-lg border border-border bg-card p-4 hover:border-accent/40">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
              <q.icon className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-medium">{q.title}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">{q.body}</span>
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        {state.collective.length} community concerns are open across participating universities. All records shown are synthetic demonstration data.
      </p>
    </>
  )
}
