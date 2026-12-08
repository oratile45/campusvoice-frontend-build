'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge, Card, CardHeader, Field, Modal, Notice, PageHeader, StatusBadge, Textarea } from '@/components/ui-kit'
import { CaseTimeline } from '@/components/case/case-timeline'
import { CommitmentList } from '@/components/case/commitment-list'
import { useStore } from '@/lib/store'
import { categoryLabel, stakeholderName, universityById } from '@/lib/reference-data'
import { formatDate, isOverdue } from '@/lib/format'

export default function SrcCollectivePage() {
  const { state, dispatch } = useStore()
  const [openId, setOpenId] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const c = state.collective.find((x) => x.id === openId)
  const linked = c ? state.grievances.find((g) => g.id === c.caseId) : undefined

  return (
    <>
      <PageHeader title="Collective concerns" description="Aggregated concerns shared by many students. Counts are anonymous — the SRC never sees who joined." />
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Collective concerns</caption>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Concern</th>
                <th scope="col" className="px-3 py-3 font-medium">Affected</th>
                <th scope="col" className="px-3 py-3 font-medium">Responsible</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.collective.map((x) => {
                const g = state.grievances.find((y) => y.id === x.caseId)
                const late = g?.commitments.some((cm) => cm.status === 'Promised' && isOverdue(cm.dueDate))
                return (
                  <tr key={x.id}>
                    <td className="px-5 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">{x.title}</span>
                        <span className="text-xs text-muted-foreground">
                          {categoryLabel(x.category)} · {universityById(x.universityId)?.shortName} {x.campus}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-semibold tabular-nums">{x.affectedCount}</td>
                    <td className="px-3 py-3">{stakeholderName(x.responsibleStakeholderId)}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        <StatusBadge status={x.status} />
                        {late && <Badge tone="danger">Overdue commitment</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => setOpenId(x.id)}>Open</Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!c} onClose={() => setOpenId(null)} title={c?.title ?? ''} description={c ? `${c.affectedCount} students affected · first reported ${formatDate(c.firstReported)}` : ''} size="lg">
        {c && linked && (
          <>
            <p className="text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
            <Card>
              <CardHeader title="Commitments" />
              <div className="px-5 py-4">
                <CommitmentList grievanceId={linked.id} commitments={linked.commitments} />
              </div>
            </Card>
            <Card>
              <CardHeader title="Public & stakeholder timeline" />
              <div className="px-5 py-4">
                <CaseTimeline entries={linked.timeline.filter((t) => t.visibility !== 'restricted')} showVisibility />
              </div>
            </Card>
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                dispatch({ type: 'ADD_MESSAGE', id: linked.id, body: msg })
                setMsg('')
              }}
            >
              <Field label="Message responsible stakeholders" htmlFor="src-msg">
                <Textarea id="src-msg" rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} required />
              </Field>
              <Button type="submit" className="w-fit">Send to case thread</Button>
            </form>
            {linked.messages.length > 0 && (
              <ul className="flex flex-col gap-2">
                {linked.messages.slice(-4).map((m) => (
                  <li key={m.id} className="rounded-md bg-muted px-3 py-2 text-sm">
                    <span className="font-medium">{m.author}: </span>
                    {m.body}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {c && !linked && <Notice>No linked case record.</Notice>}
      </Modal>
    </>
  )
}
