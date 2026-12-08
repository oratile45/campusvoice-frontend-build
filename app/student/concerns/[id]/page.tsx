'use client'

import Link from 'next/link'
import { use, useState } from 'react'
import { ArrowLeft, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Card, CardHeader, EmptyState, Notice, PageHeader, StatusBadge, Textarea } from '@/components/ui-kit'
import { CaseTimeline } from '@/components/case/case-timeline'
import { CommitmentList } from '@/components/case/commitment-list'
import { useStore } from '@/lib/store'
import { DEMO_STUDENT_ID, categoryLabel, stakeholderName, universityById } from '@/lib/reference-data'
import { formatDate, formatDateTime } from '@/lib/format'

export default function StudentConcernDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { state, dispatch } = useStore()
  const g = state.grievances.find((x) => x.id === id)
  const [comment, setComment] = useState('')
  const [askFeedback, setAskFeedback] = useState<null | boolean>(null)

  if (!g || g.ownerStudentId !== DEMO_STUDENT_ID) {
    return <EmptyState title="Concern not found" description="This concern does not exist or you do not have permission to view it." />
  }

  const timeline = g.timeline.filter((t) => t.visibility !== 'stakeholders' && (t.visibility !== 'restricted' || g.confidential))
  const canGiveFeedback = g.status === 'Resolution Proposed' || (g.status !== 'Resolved' && g.commitments.some((c) => c.status === 'Implemented'))

  return (
    <>
      <Link href="/student/concerns" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to my concerns
      </Link>
      <PageHeader title={g.title} description={`${g.reference} · submitted ${formatDateTime(g.submittedAt)} · ${universityById(g.universityId)?.shortName}, ${g.campus}`} actions={<StatusBadge status={g.status} />} />

      {g.confidential && (
        <Notice tone="warning" title="Confidential case" className="mb-6">
          This case is handled only by authorised specialist personnel. It is never shown in community concerns, SRC views or analytics.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader title="Progress timeline" description="Every update from offices handling your concern." />
            <div className="px-5 py-4">
              <CaseTimeline entries={timeline} />
            </div>
          </Card>

          {canGiveFeedback && (
            <Card>
              <CardHeader title="Has this been resolved?" description="Your confirmation closes the case. If not, it will be reopened and escalated for further help." />
              <div className="flex flex-col gap-3 px-5 py-4">
                {askFeedback === null ? (
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => setAskFeedback(true)}>Yes, it is resolved</Button>
                    <Button variant="outline" onClick={() => setAskFeedback(false)}>No, I still need help</Button>
                  </div>
                ) : (
                  <form
                    className="flex flex-col gap-3"
                    onSubmit={(e) => {
                      e.preventDefault()
                      dispatch({ type: 'STUDENT_FEEDBACK', id: g.id, resolved: askFeedback, comment: comment || undefined })
                      setAskFeedback(null)
                    }}
                  >
                    <label htmlFor="fb" className="text-sm font-medium">
                      {askFeedback ? 'Anything you would like to add? (optional)' : 'What is still outstanding?'}
                    </label>
                    <Textarea id="fb" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} required={!askFeedback} />
                    <div className="flex gap-2">
                      <Button type="submit">{askFeedback ? 'Confirm resolution' : 'Reopen concern'}</Button>
                      <Button type="button" variant="ghost" onClick={() => setAskFeedback(null)}>Cancel</Button>
                    </div>
                  </form>
                )}
              </div>
            </Card>
          )}
          {g.studentFeedback && (
            <Notice tone={g.studentFeedback.resolved ? 'success' : 'warning'} title={g.studentFeedback.resolved ? 'You confirmed this concern is resolved' : 'You reopened this concern'}>
              {g.studentFeedback.comment ?? 'No comment added.'} · {formatDateTime(g.studentFeedback.at)}
            </Notice>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Details" />
            <dl className="flex flex-col gap-3 px-5 py-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Categories</dt>
                <dd className="flex flex-wrap gap-1 pt-1">
                  {g.categories.map((c) => <Badge key={c}>{categoryLabel(c)}</Badge>)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Your description</dt>
                <dd className="leading-relaxed">{g.description}</dd>
              </div>
              {g.attachments.length > 0 && (
                <div>
                  <dt className="text-xs text-muted-foreground">Attachments</dt>
                  <dd className="flex flex-col gap-1 pt-1">
                    {g.attachments.map((a) => (
                      <span key={a.id} className="inline-flex items-center gap-1.5 text-sm">
                        <Lock className="size-3 text-muted-foreground" aria-hidden="true" /> {a.name}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </Card>
          <Card>
            <CardHeader title="Who is responsible" />
            <ul className="flex flex-col divide-y divide-border">
              {g.assignments.map((a) => (
                <li key={a.id} className="flex flex-col gap-0.5 px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{stakeholderName(a.stakeholderId)}</span>
                    <Badge tone={a.role === 'responsible' ? 'navy' : 'neutral'}>{a.role}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {a.acknowledged ? 'Acknowledged' : 'Not yet acknowledged'} · response due {formatDate(a.responseDeadline)}
                  </span>
                </li>
              ))}
              {g.assignments.length === 0 && <li className="px-5 py-3 text-sm text-muted-foreground">Being assigned.</li>}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Commitments made" />
            <div className="px-5 py-4">
              <CommitmentList grievanceId={g.id} commitments={g.commitments} />
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
