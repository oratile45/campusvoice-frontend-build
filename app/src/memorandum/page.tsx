'use client'

import { useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Card, CardHeader, Field, Input, Notice, PageHeader, Textarea } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { categoryLabel, stakeholderName } from '@/lib/reference-data'
import { formatDate, formatDateTime, isOverdue, nowIso, uid } from '@/lib/format'
import type { AppState } from '@/lib/store'

function draftBody(state: AppState, ids: string[]) {
  const sections = state.collective
    .filter((c) => ids.includes(c.id))
    .map((c, i) => {
      const g = state.grievances.find((x) => x.id === c.caseId)
      const commits = g?.commitments.map((cm) => `   - ${cm.description} (${stakeholderName(cm.stakeholderId)}, due ${formatDate(cm.dueDate)}): ${cm.status}${cm.status === 'Promised' && isOverdue(cm.dueDate) ? ' — OVERDUE' : ''}`).join('\n') || '   - No commitments recorded.'
      return `${i + 1}. ${c.title}\n   Category: ${categoryLabel(c.category)} · Students affected: ${c.affectedCount} · First reported: ${formatDate(c.firstReported)}\n   Summary: ${c.summary}\n   Responsible office: ${stakeholderName(c.responsibleStakeholderId)}\n   Commitments to date:\n${commits}\n   Request: A written, time-bound response with a named accountable official.`
    })
  return `To: University Management\nFrom: Student Representative Council\nDate: ${formatDate(nowIso())}\n\nPurpose\nThis memorandum consolidates collective student concerns recorded on CampusVoice and requests documented responses within 7 working days.\n\nConcerns\n${sections.join('\n\n')}\n\nProposed next step\nA joint engagement meeting to agree on an action plan, with progress published to affected students through CampusVoice.`
}

export default function MemorandumPage() {
  const { state, dispatch } = useStore()
  const [selected, setSelected] = useState<string[]>([])
  const [title, setTitle] = useState('Memorandum of student concerns')
  const [body, setBody] = useState('')
  const [saved, setSaved] = useState(false)

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <>
      <PageHeader title="Memorandum builder" description="Turn collective concerns into a structured, evidence-based memorandum. Drafts are editable before submission." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="1. Select concerns" />
          <ul className="flex flex-col gap-1 px-3 py-3">
            {state.collective.map((c) => (
              <li key={c.id}>
                <label className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2 hover:bg-muted">
                  <input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggle(c.id)} className="mt-1 size-4 accent-accent" />
                  <span className="flex flex-col">
                    <span className="text-sm font-medium">{c.title}</span>
                    <span className="text-xs text-muted-foreground">{c.affectedCount} affected</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-5 py-3">
            <Button disabled={!selected.length} onClick={() => { setBody(draftBody(state, selected)); setSaved(false) }}>
              <FileText aria-hidden="true" /> Generate draft
            </Button>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="2. Review & edit" />
          <div className="flex flex-col gap-4 px-5 py-4">
            {saved && <Notice tone="success">Memorandum saved as draft.</Notice>}
            <Field label="Title" htmlFor="m-title">
              <Input id="m-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Body" htmlFor="m-body">
              <Textarea id="m-body" rows={18} value={body} onChange={(e) => setBody(e.target.value)} className="font-mono text-xs" placeholder="Select concerns and generate a draft." />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={!body}
                onClick={() => {
                  dispatch({ type: 'SAVE_MEMO', memo: { id: uid('memo'), title, body, collectiveIds: selected, createdAt: nowIso(), status: 'Draft' } })
                  setSaved(true)
                }}
              >
                Save draft
              </Button>
              <Button
                variant="outline"
                disabled={!body}
                onClick={() => {
                  const url = URL.createObjectURL(new Blob([`${title}\n\n${body}`], { type: 'text/plain' }))
                  const a = document.createElement('a')
                  a.href = url
                  a.download = 'campusvoice-memorandum.txt'
                  a.click()
                  URL.revokeObjectURL(url)
                }}
              >
                <Download aria-hidden="true" /> Download
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {state.memoranda.length > 0 && (
        <Card className="mt-6">
          <CardHeader title="Saved memoranda" />
          <ul className="divide-y divide-border">
            {state.memoranda.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{m.title}</span>
                  <span className="text-xs text-muted-foreground">{formatDateTime(m.createdAt)} · {m.collectiveIds.length} concerns</span>
                </div>
                <Badge>{m.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}
