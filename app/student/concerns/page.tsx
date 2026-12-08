'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Lock, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, EmptyState, Input, PageHeader, StatusBadge, Tabs, Badge } from '@/components/ui-kit'
import { useStudentGrievances } from '@/lib/store'
import { formatDate } from '@/lib/format'
import { categoryLabel, stakeholderName } from '@/lib/reference-data'

type Filter = 'active' | 'resolved' | 'all'

export default function MyConcernsPage() {
  const mine = useStudentGrievances()
  const [tab, setTab] = useState<Filter>('active')
  const [q, setQ] = useState('')
  const list = mine
    .filter((g) => (tab === 'all' ? true : tab === 'resolved' ? g.status === 'Resolved' : g.status !== 'Resolved'))
    .filter((g) => `${g.title} ${g.reference}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader
        title="My concerns"
        description="Track every concern you have raised, see who is responsible and confirm when it is resolved."
        actions={
          <Button render={<Link href="/student/report" />}>
            <MessageSquare aria-hidden="true" /> Report a concern
          </Button>
        }
      />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <Tabs
            label="Filter concerns"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'active', label: 'Active', count: mine.filter((g) => g.status !== 'Resolved').length },
              { id: 'resolved', label: 'Resolved', count: mine.filter((g) => g.status === 'Resolved').length },
              { id: 'all', label: 'All', count: mine.length },
            ]}
          />
          <div className="md:w-72">
            <label htmlFor="search" className="sr-only">Search concerns</label>
            <Input id="search" placeholder="Search by title or reference" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {list.length === 0 ? (
          <EmptyState title="No concerns match" description="Try a different filter or report a new concern." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {list.map((g) => {
              const responsible = g.assignments.find((a) => a.role === 'responsible')
              return (
                <Card key={g.id} className="flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <p className="text-xs font-medium text-muted-foreground">{g.reference}</p>
                      <h2 className="text-sm font-semibold">{g.title}</h2>
                    </div>
                    <StatusBadge status={g.status} />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.confidential && (
                      <Badge tone="warning">
                        <Lock className="size-3" aria-hidden="true" /> Confidential
                      </Badge>
                    )}
                    {g.categories.map((c) => (
                      <Badge key={c}>{categoryLabel(c)}</Badge>
                    ))}
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Responsible</dt>
                      <dd className="font-medium">{responsible ? stakeholderName(responsible.stakeholderId) : 'Being assigned'}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Expected response</dt>
                      <dd className="font-medium">{responsible ? formatDate(responsible.responseDeadline) : '—'}</dd>
                    </div>
                  </dl>
                  <Button variant="outline" className="mt-auto w-fit" render={<Link href={`/student/concerns/${g.id}`} />}>
                    View timeline
                  </Button>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
