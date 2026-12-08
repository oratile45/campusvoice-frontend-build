'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge, Card, CardHeader, Field, Input, Notice, PageHeader, Select, Textarea } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { buildGrievance } from '@/lib/services/grievances'
import { classifyText } from '@/lib/services/nlp'
import { UNIVERSITIES, categoryLabel, stakeholderName } from '@/lib/reference-data'
import { formatDateTime } from '@/lib/format'
import type { ReportingChannel } from '@/lib/types'

const CHANNELS: ReportingChannel[] = ['Student meeting', 'Walk-in consultation', 'Telephone call', 'Physical complaint form', 'Community engagement']

export default function AssistedReportingPage() {
  const { state, dispatch } = useStore()
  const [channel, setChannel] = useState<ReportingChannel>('Walk-in consultation')
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [uni, setUni] = useState('spu')
  const [campus, setCampus] = useState('Central Campus')
  const [consent, setConsent] = useState(false)
  const [done, setDone] = useState<string | null>(null)

  const cls = useMemo(() => (desc.trim().length > 15 ? classifyText(desc) : null), [desc])
  const university = UNIVERSITIES.find((u) => u.id === uni)
  const logged = state.grievances.filter((g) => g.channel !== 'CampusVoice app')

  return (
    <>
      <PageHeader
        title="Assisted reporting"
        description="Log concerns raised offline — at meetings, walk-ins, by phone or on paper forms — so students without data or devices are still heard."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="New assisted report" />
          <form
            className="flex flex-col gap-4 px-5 py-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!cls) return
              const g = buildGrievance(
                {
                  title,
                  description: desc,
                  categories: [cls.primary, ...cls.secondary],
                  universityId: uni,
                  campus,
                  department: 'Student Affairs',
                  stakeholderIds: cls.stakeholderIds,
                  confidential: cls.sensitive,
                  channel,
                  consentRecorded: consent,
                },
                state.grievances,
              )
              dispatch({ type: 'SUBMIT_GRIEVANCE', grievance: g })
              setDone(g.reference)
              setTitle('')
              setDesc('')
              setConsent(false)
            }}
          >
            {done && <Notice tone="success" title={`Logged as ${done}`}>The case has been routed to the responsible office.</Notice>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Reporting channel" htmlFor="ch">
                <Select id="ch" value={channel} onChange={(e) => setChannel(e.target.value as ReportingChannel)}>
                  {CHANNELS.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Short title" htmlFor="t">
                <Input id="t" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </Field>
              <Field label="University" htmlFor="u">
                <Select id="u" value={uni} onChange={(e) => { setUni(e.target.value); setCampus(UNIVERSITIES.find((x) => x.id === e.target.value)?.campuses[0] ?? '') }}>
                  {UNIVERSITIES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </Select>
              </Field>
              <Field label="Campus" htmlFor="cp">
                <Select id="cp" value={campus} onChange={(e) => setCampus(e.target.value)}>
                  {university?.campuses.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="What did the student describe?" htmlFor="d" hint="Do not record names or student numbers here.">
              <Textarea id="d" rows={5} value={desc} onChange={(e) => setDesc(e.target.value)} required />
            </Field>
            {cls && (
              <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/50 p-3 text-sm">
                <p className="font-medium">Suggested classification</p>
                <div className="flex flex-wrap gap-1.5">
                  {[cls.primary, ...cls.secondary].map((c) => <Badge key={c} tone="navy">{categoryLabel(c)}</Badge>)}
                  {cls.sensitive && <Badge tone="warning">Confidential pathway</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">Routes to: {cls.stakeholderIds.map(stakeholderName).join(', ')}</p>
              </div>
            )}
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-4 accent-accent" />
              The student gave verbal or written consent for this concern to be recorded and shared with the responsible office.
            </label>
            <Button type="submit" className="w-fit" disabled={!cls}>Log assisted report</Button>
          </form>
        </Card>
        <Card>
          <CardHeader title="Recently logged" />
          <ul className="divide-y divide-border">
            {logged.slice(0, 8).map((g) => (
              <li key={g.id} className="flex flex-col gap-0.5 px-5 py-3">
                <span className="text-sm font-medium">{g.confidential ? 'Confidential concern' : g.title}</span>
                <span className="text-xs text-muted-foreground">{g.reference} · {g.channel} · {formatDateTime(g.submittedAt)}</span>
              </li>
            ))}
            {logged.length === 0 && <li className="px-5 py-3 text-sm text-muted-foreground">None yet.</li>}
          </ul>
        </Card>
      </div>
    </>
  )
}
