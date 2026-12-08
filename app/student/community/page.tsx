'use client'

import { useState } from 'react'
import { Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Card, Field, Modal, Notice, PageHeader, ProvenanceBadge, Select, StatusBadge, Textarea } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { CATEGORIES, categoryLabel, stakeholderName, universityById, UNIVERSITIES } from '@/lib/reference-data'
import { formatDate } from '@/lib/format'

export default function CommunityPage() {
  const { state, dispatch } = useStore()
  const [uni, setUni] = useState('all')
  const [cat, setCat] = useState('all')
  const [joining, setJoining] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const list = state.collective
    .filter((c) => uni === 'all' || c.universityId === uni)
    .filter((c) => cat === 'all' || c.category === cat)
  const target = state.collective.find((c) => c.id === joining)

  return (
    <>
      <PageHeader
        title="Community concerns"
        description="Shared concerns raised by students. No names or personal details are ever shown. If you are affected, add your voice — each person is counted once."
      />
      <Notice className="mb-5">
        Confidential concerns (GBV, harassment, discrimination, personal safety and mental health) never appear here.
      </Notice>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:w-2/3">
        <Field label="University" htmlFor="f-uni">
          <Select id="f-uni" value={uni} onChange={(e) => setUni(e.target.value)}>
            <option value="all">All universities</option>
            {UNIVERSITIES.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        </Field>
        <Field label="Category" htmlFor="f-cat">
          <Select id="f-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.filter((c) => !c.sensitive).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => {
          const joined = Boolean(state.participation[c.id])
          return (
            <Card key={c.id} className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-sm font-semibold">{c.title}</h2>
                <StatusBadge status={c.status} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge>{categoryLabel(c.category)}</Badge>
                <Badge>{universityById(c.universityId)?.shortName} · {c.campus}</Badge>
                <ProvenanceBadge provenance={c.provenance} />
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Students affected</dt>
                  <dd className="flex items-center gap-1 text-base font-semibold tabular-nums">
                    <Users className="size-4 text-accent" aria-hidden="true" /> {c.affectedCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">First reported</dt>
                  <dd className="font-medium">{formatDate(c.firstReported)}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted-foreground">Responsible</dt>
                  <dd className="font-medium">{stakeholderName(c.responsibleStakeholderId)}</dd>
                </div>
              </dl>
              <p className="rounded-md bg-muted px-3 py-2 text-xs leading-relaxed">
                <span className="font-medium">Latest public update: </span>
                {c.latestPublicUpdate}
              </p>
              <div className="mt-auto flex flex-wrap gap-2">
                {joined ? (
                  <>
                    <Badge tone="success">You indicated you are affected</Badge>
                    <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'WITHDRAW_COLLECTIVE', collectiveId: c.id })}>
                      Withdraw participation
                    </Button>
                  </>
                ) : (
                  <Button size="sm" onClick={() => setJoining(c.id)}>I&apos;m also affected</Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <Modal
        open={!!target}
        onClose={() => setJoining(null)}
        title="Add your voice"
        description={target?.title}
        footer={
          <>
            <Button variant="ghost" onClick={() => setJoining(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (target) dispatch({ type: 'JOIN_COLLECTIVE', collectiveId: target.id, note: note || undefined })
                setJoining(null)
                setNote('')
              }}
            >
              Confirm I&apos;m affected
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your participation is counted once and only the total is shown publicly. You will receive updates on this concern and can withdraw at any time.
        </p>
        <Field label="Add a private note (optional)" htmlFor="join-note" hint="Only visible to the responsible office, never to other students.">
          <Textarea id="join-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </Modal>
    </>
  )
}
