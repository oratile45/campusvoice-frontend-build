'use client'

import { Badge, Card, CardHeader } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { stakeholderName } from '@/lib/reference-data'
import { formatDate, isOverdue } from '@/lib/format'

export function CommitmentTracker({ includeConfidential = false }: { includeConfidential?: boolean }) {
  const { state } = useStore()
  const rows = state.grievances
    .filter((g) => includeConfidential || !g.confidential)
    .flatMap((g) => g.commitments.map((c) => ({ ...c, ref: g.reference, title: g.confidential ? 'Confidential case' : g.title })))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  return (
    <Card>
      <CardHeader title="Commitment register" description="Every promise made, by whom, and whether it was delivered." />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Commitments</caption>
          <thead className="border-b border-border text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-2 font-medium">Commitment</th>
              <th scope="col" className="px-3 py-2 font-medium">Owner</th>
              <th scope="col" className="px-3 py-2 font-medium">Due</th>
              <th scope="col" className="px-5 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((c) => {
              const late = c.status === 'Promised' && isOverdue(c.dueDate)
              return (
                <tr key={c.id}>
                  <td className="px-5 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium">{c.description}</span>
                      <span className="text-xs text-muted-foreground">{c.ref} · {c.title}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3">{stakeholderName(c.stakeholderId)}</td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums">{formatDate(c.dueDate)}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      <Badge tone={c.status === 'Verified' ? 'success' : c.status === 'Implemented' ? 'blue' : 'warning'}>{c.status}</Badge>
                      {late && <Badge tone="danger">Overdue</Badge>}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
