'use client'

import Link from 'next/link'
import { AlertTriangle, ClipboardList, FileText, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, Notice, PageHeader, StatCard, StatusBadge } from '@/components/ui-kit'
import { BarList } from '@/components/charts/bar-list'
import { useStore } from '@/lib/store'
import { categoryLabel, stakeholderName } from '@/lib/reference-data'
import { formatDate, isOverdue } from '@/lib/format'

export default function SrcDashboard() {
  const { state } = useStore()
  const open = state.grievances.filter((g) => !g.confidential && g.status !== 'Resolved')
  const overdue = state.grievances.filter((g) => !g.confidential && g.commitments.some((c) => c.status === 'Promised' && isOverdue(c.dueDate)))
  const assisted = state.grievances.filter((g) => g.channel !== 'CampusVoice app')
  const totals = new Map<string, number>()
  state.collective.forEach((c) => totals.set(categoryLabel(c.category), (totals.get(categoryLabel(c.category)) ?? 0) + c.affectedCount))

  return (
    <>
      <PageHeader
        title="SRC dashboard"
        description="Anonymised, aggregated view of student concerns. Individual identities and confidential cases are never shown to the SRC."
        actions={
          <Button render={<Link href="/src/assisted-reporting" />}>
            <ClipboardList aria-hidden="true" /> Assisted report
          </Button>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open non-confidential cases" value={open.length} icon={<Users className="size-4" />} />
        <StatCard label="Collective concerns" value={state.collective.length} hint={`${state.collective.reduce((s, c) => s + c.affectedCount, 0)} students affected`} />
        <StatCard label="Overdue commitments" value={overdue.length} tone={overdue.length ? 'danger' : 'success'} icon={<AlertTriangle className="size-4" />} />
        <StatCard label="Assisted reports logged" value={assisted.length} hint="Walk-in, phone, meetings & forms" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Collective concerns needing attention"
            action={<Button variant="outline" size="sm" render={<Link href="/src/grievances" />}>View all</Button>}
          />
          <ul className="divide-y divide-border">
            {state.collective.map((c) => (
              <li key={c.id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col">
                  <span className="text-sm font-medium">{c.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {c.affectedCount} affected · {stakeholderName(c.responsibleStakeholderId)} · since {formatDate(c.firstReported)}
                  </span>
                </div>
                <StatusBadge status={c.status} />
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Students affected by category" />
          <div className="px-5 py-4">
            <BarList items={[...totals].map(([label, value]) => ({ label, value }))} />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Notice title="Upcoming engagement">
          {state.meetings[0] ? `${state.meetings[0].title} on ${formatDate(state.meetings[0].date)}.` : 'No meetings scheduled.'}{' '}
          <Link href="/src/collaboration" className="font-medium text-accent hover:underline">Engagement Centre</Link>
        </Notice>
        <Notice tone="info" title="Prepare a memorandum">
          Build an evidence-based memorandum from collective concerns and commitment history.{' '}
          <Link href="/src/memorandum" className="inline-flex items-center gap-1 font-medium text-accent hover:underline">
            <FileText className="size-3" aria-hidden="true" /> Memorandum Builder
          </Link>
        </Notice>
      </div>
    </>
  )
}
