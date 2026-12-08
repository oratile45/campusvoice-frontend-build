'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Card, CardHeader, Field, Input, Notice, PageHeader, Select, StatusBadge, Textarea } from '@/components/ui-kit'
import { CaseTimeline } from './case-timeline'
import { CommitmentList } from './commitment-list'
import { InterventionPanel } from './intervention-panel'
import { PriorityPanel } from './priority-panel'
import { useStore } from '@/lib/store'
import { STAKEHOLDERS, STATUSES, categoryLabel, stakeholderName, universityById } from '@/lib/reference-data'
import { addDays, formatDate, formatDateTime, nowIso } from '@/lib/format'
import type { Grievance, GrievanceStatus, Visibility } from '@/lib/types'

export function CaseWorkspace({
  g,
  backHref,
  mode,
  stakeholderId,
}: {
  g: Grievance
  backHref: string
  mode: 'management' | 'stakeholder'
  stakeholderId?: string
}) {
  const { dispatch } = useStore()
  const isMgmt = mode === 'management'
  const today = nowIso().slice(0, 10)
  const [status, setStatus] = useState<GrievanceStatus>(g.status)
  const [note, setNote] = useState('')
  const [vis, setVis] = useState<Visibility>('student')
  const [assignTo, setAssignTo] = useState('dean-students')
  const [assignRole, setAssignRole] = useState<'responsible' | 'supporting'>('supporting')
  const [cDesc, setCDesc] = useState('')
  const [cDue, setCDue] = useState(addDays(today, 7))
  const [cOwner, setCOwner] = useState(stakeholderId ?? g.assignments[0]?.stakeholderId ?? 'dean-students')
  const [msg, setMsg] = useState('')
  const [escTo, setEscTo] = useState('ombud')
  const [escWhy, setEscWhy] = useState('')

  const myAssignment = stakeholderId ? g.assignments.find((a) => a.stakeholderId === stakeholderId) : undefined

  return (
    <>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back
      </Link>
      <PageHeader
        title={g.confidential && !isMgmt && stakeholderId !== 'support-services' ? 'Confidential case' : g.title}
        description={`${g.reference} · ${universityById(g.universityId)?.shortName} ${g.campus} · ${g.department} · ${g.channel} · submitted ${formatDateTime(g.submittedAt)}`}
        actions={<StatusBadge status={g.status} />}
      />
      {g.confidential && (
        <Notice tone="warning" title="Restricted case" className="mb-6">
          Access to this case is logged in the audit trail. Share only the minimum necessary information with other offices.
        </Notice>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader title="Concern" />
            <div className="flex flex-col gap-3 px-5 py-4">
              <p className="text-sm leading-relaxed">{g.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {g.categories.map((c) => <Badge key={c} tone="navy">{categoryLabel(c)}</Badge>)}
                {g.affectedCount ? <Badge tone="blue">{g.affectedCount} students affected</Badge> : null}
                {g.consentRecorded && <Badge tone="success">Consent recorded</Badge>}
              </div>
              {g.attachments.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {g.attachments.map((a) => (
                    <li key={a.id} className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs">
                      {a.restricted && <Lock className="size-3" aria-hidden="true" />} {a.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          {myAssignment && !myAssignment.acknowledged && (
            <Notice tone="warning" title={`Response due ${formatDate(myAssignment.responseDeadline)}`}>
              <span className="flex flex-wrap items-center gap-3">
                Acknowledge this referral so the student knows it is being handled.
                <Button size="sm" onClick={() => dispatch({ type: 'ACKNOWLEDGE_ASSIGNMENT', id: g.id, stakeholderId: myAssignment.stakeholderId })}>
                  Acknowledge
                </Button>
              </span>
            </Notice>
          )}

          <Card>
            <CardHeader title="Update status" />
            <form
              className="grid gap-3 px-5 py-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault()
                dispatch({ type: 'UPDATE_STATUS', id: g.id, status, note, visibility: vis })
                setNote('')
              }}
            >
              <Field label="Status" htmlFor="st">
                <Select id="st" value={status} onChange={(e) => setStatus(e.target.value as GrievanceStatus)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
              <Field label="Visible to" htmlFor="vis">
                <Select id="vis" value={vis} onChange={(e) => setVis(e.target.value as Visibility)}>
                  <option value="student">Student & stakeholders</option>
                  <option value="public">Public (community update)</option>
                  <option value="stakeholders">Stakeholders only</option>
                  <option value="restricted">Restricted</option>
                </Select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Update note" htmlFor="nt">
                  <Textarea id="nt" rows={2} value={note} onChange={(e) => setNote(e.target.value)} required />
                </Field>
              </div>
              <Button type="submit" className="w-fit">Post update</Button>
            </form>
          </Card>

          <Card>
            <CardHeader title="Commitments" description="Promised → Implemented → Verified. Overdue commitments escalate automatically." />
            <div className="flex flex-col gap-4 px-5 py-4">
              <CommitmentList grievanceId={g.id} commitments={g.commitments} editableFor={isMgmt ? 'all' : stakeholderId} />
              <form
                className="grid gap-3 border-t border-border pt-4 sm:grid-cols-[1fr_auto_auto]"
                onSubmit={(e) => {
                  e.preventDefault()
                  dispatch({ type: 'ADD_COMMITMENT', id: g.id, stakeholderId: cOwner, description: cDesc, dueDate: cDue })
                  setCDesc('')
                }}
              >
                <Field label="New commitment" htmlFor="cd">
                  <Input id="cd" value={cDesc} onChange={(e) => setCDesc(e.target.value)} required placeholder="e.g. Release November allowance" />
                </Field>
                {isMgmt ? (
                  <Field label="Owner" htmlFor="co">
                    <Select id="co" value={cOwner} onChange={(e) => setCOwner(e.target.value)}>
                      {STAKEHOLDERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </Select>
                  </Field>
                ) : null}
                <Field label="Due" htmlFor="cdu">
                  <Input id="cdu" type="date" min={today} value={cDue} onChange={(e) => setCDue(e.target.value)} />
                </Field>
                <Button type="submit" className="w-fit sm:col-span-3">Add commitment</Button>
              </form>
            </div>
          </Card>

          {isMgmt && <InterventionPanel g={g} />}

          <Card>
            <CardHeader title="Case thread" description="Messages between offices handling this case." />
            <div className="flex flex-col gap-3 px-5 py-4">
              {g.messages.length === 0 && <p className="text-sm text-muted-foreground">No messages yet.</p>}
              <ul className="flex flex-col gap-2">
                {g.messages.map((m) => (
                  <li key={m.id} className="rounded-md bg-muted px-3 py-2 text-sm">
                    <p className="text-xs text-muted-foreground">{m.author} · {formatDateTime(m.at)}</p>
                    <p className="leading-relaxed">{m.body}</p>
                  </li>
                ))}
              </ul>
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  dispatch({ type: 'ADD_MESSAGE', id: g.id, body: msg, stakeholderId })
                  setMsg('')
                }}
              >
                <label htmlFor="msg" className="sr-only">Message</label>
                <Textarea id="msg" rows={2} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a message to other offices" required />
                <Button type="submit" size="sm" className="w-fit">Send</Button>
              </form>
            </div>
          </Card>

          <Card>
            <CardHeader title="Timeline & audit" />
            <div className="px-5 py-4">
              <CaseTimeline entries={g.timeline} showVisibility />
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <PriorityPanel g={g} canOverride={isMgmt} />

          <Card>
            <CardHeader title="Assignments" />
            <ul className="divide-y divide-border">
              {g.assignments.map((a) => (
                <li key={a.id} className="flex flex-col gap-0.5 px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{stakeholderName(a.stakeholderId)}</span>
                    <Badge tone={a.role === 'responsible' ? 'navy' : 'neutral'}>{a.role}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {a.acknowledged ? 'Acknowledged' : 'Awaiting acknowledgement'} · due {formatDate(a.responseDeadline)}
                  </span>
                </li>
              ))}
            </ul>
            {isMgmt && (
              <form
                className="flex flex-col gap-2 border-t border-border px-5 py-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  dispatch({ type: 'ASSIGN', id: g.id, stakeholderId: assignTo, role: assignRole, deadline: addDays(today, assignRole === 'responsible' ? 3 : 5) })
                }}
              >
                <Field label="Add stakeholder" htmlFor="as">
                  <Select id="as" value={assignTo} onChange={(e) => setAssignTo(e.target.value)}>
                    {STAKEHOLDERS.filter((s) => s.id !== 'src' || !g.confidential).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </Select>
                </Field>
                <Field label="Role" htmlFor="ar">
                  <Select id="ar" value={assignRole} onChange={(e) => setAssignRole(e.target.value as 'responsible' | 'supporting')}>
                    <option value="supporting">Supporting</option>
                    <option value="responsible">Responsible</option>
                  </Select>
                </Field>
                <Button size="sm" type="submit" className="w-fit">Assign</Button>
              </form>
            )}
          </Card>

          <Card>
            <CardHeader title="Escalate" description="Refer to a higher or independent office with a reason." />
            <form
              className="flex flex-col gap-2 px-5 py-4"
              onSubmit={(e) => {
                e.preventDefault()
                dispatch({ type: 'ESCALATE', id: g.id, toStakeholderId: escTo, reason: escWhy })
                setEscWhy('')
              }}
            >
              <Field label="Escalate to" htmlFor="et">
                <Select id="et" value={escTo} onChange={(e) => setEscTo(e.target.value)}>
                  {STAKEHOLDERS.filter((s) => s.id !== 'src').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
              </Field>
              <Field label="Reason" htmlFor="ew">
                <Textarea id="ew" rows={2} value={escWhy} onChange={(e) => setEscWhy(e.target.value)} required />
              </Field>
              <Button size="sm" variant="destructive" type="submit" className="w-fit">Escalate case</Button>
            </form>
          </Card>

          {g.studentFeedback && (
            <Notice tone={g.studentFeedback.resolved ? 'success' : 'danger'} title={g.studentFeedback.resolved ? 'Student confirmed resolution' : 'Student reopened case'}>
              {g.studentFeedback.comment ?? 'No comment.'}
            </Notice>
          )}
        </div>
      </div>
    </>
  )
}
