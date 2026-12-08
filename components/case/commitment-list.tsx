'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, type BadgeTone, Input } from '@/components/ui-kit'
import { formatDate, isOverdue } from '@/lib/format'
import { stakeholderName } from '@/lib/reference-data'
import { useStore } from '@/lib/store'
import type { Commitment, CommitmentStatus } from '@/lib/types'

const TONE: Record<CommitmentStatus, BadgeTone> = { Promised: 'warning', Implemented: 'blue', Verified: 'success' }
const NEXT: Partial<Record<CommitmentStatus, CommitmentStatus>> = { Promised: 'Implemented', Implemented: 'Verified' }

export function CommitmentList({
  grievanceId,
  commitments,
  editableFor,
}: {
  grievanceId: string
  commitments: Commitment[]
  editableFor?: 'all' | string
}) {
  const { dispatch } = useStore()
  const [evidenceFor, setEvidenceFor] = useState<string | null>(null)
  const [evidence, setEvidence] = useState('')

  if (commitments.length === 0) return <p className="text-sm text-muted-foreground">No commitments recorded yet.</p>

  return (
    <ul className="flex flex-col gap-2">
      {commitments.map((c) => {
        const overdue = c.status === 'Promised' && isOverdue(c.dueDate)
        const canEdit = editableFor === 'all' || editableFor === c.stakeholderId
        const next = NEXT[c.status]
        return (
          <li key={c.id} className="flex flex-col gap-2 rounded-md border border-border p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-sm font-medium">{c.description}</p>
                <p className="text-xs text-muted-foreground">
                  {stakeholderName(c.stakeholderId)} · due {formatDate(c.dueDate)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {overdue && (
                  <Badge tone="danger">
                    <AlertTriangle className="size-3" aria-hidden="true" /> Overdue
                  </Badge>
                )}
                <Badge tone={TONE[c.status]}>{c.status}</Badge>
              </div>
            </div>
            {c.evidence && <p className="text-xs leading-relaxed text-muted-foreground">Evidence: {c.evidence}</p>}
            {canEdit && next && (
              evidenceFor === c.id ? (
                <form
                  className="flex flex-wrap gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    dispatch({ type: 'UPDATE_COMMITMENT', id: grievanceId, commitmentId: c.id, status: next, evidence: evidence || undefined })
                    setEvidenceFor(null)
                    setEvidence('')
                  }}
                >
                  <label htmlFor={`ev-${c.id}`} className="sr-only">
                    Evidence of action
                  </label>
                  <Input
                    id={`ev-${c.id}`}
                    className="min-w-48 flex-1"
                    placeholder={next === 'Verified' ? 'How was this verified?' : 'Describe evidence, e.g. payment batch ID'}
                    value={evidence}
                    onChange={(e) => setEvidence(e.target.value)}
                    required={next === 'Verified'}
                  />
                  <Button type="submit" size="sm">Mark {next}</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setEvidenceFor(null)}>Cancel</Button>
                </form>
              ) : (
                <Button size="sm" variant="outline" className="w-fit" onClick={() => setEvidenceFor(c.id)}>
                  Mark as {next}
                </Button>
              )
            )}
          </li>
        )
      })}
    </ul>
  )
}
