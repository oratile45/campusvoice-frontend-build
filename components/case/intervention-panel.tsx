'use client'

import { useState } from 'react'
import { ExternalLink, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Card, CardHeader, Field, Input, Notice, Select, Textarea } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { retrieveSimilarCases } from '@/lib/services/nlp'
import { HISTORICAL_CASES } from '@/lib/research-data'
import { STAKEHOLDERS } from '@/lib/reference-data'
import { addDays, nowIso, uid } from '@/lib/format'
import type { Grievance, InterventionDecision } from '@/lib/types'

export function InterventionPanel({ g }: { g: Grievance }) {
  const { dispatch } = useStore()
  const [deciding, setDeciding] = useState<{ id: string; decision: InterventionDecision } | null>(null)
  const [justification, setJustification] = useState('')
  const [modified, setModified] = useState('')
  const [converting, setConverting] = useState<string | null>(null)
  const [owner, setOwner] = useState(g.assignments[0]?.stakeholderId ?? 'dean-students')
  const [due, setDue] = useState(addDays(nowIso().slice(0, 10), 14))

  const similar = retrieveSimilarCases(g.categories).slice(0, 3)

  function generate() {
    dispatch({
      type: 'SET_INTERVENTIONS',
      id: g.id,
      interventions: similar.map((hc) => ({
        id: uid('iv'),
        title: `Apply lesson from ${hc.university} (${hc.year})`,
        description: `Documented response: ${hc.documentedResponse}. Recommended adaptation: publish a dated action plan, name an accountable official and report progress to affected students within 7 days.`,
        basedOnCaseIds: [hc.id],
        evidenceType: 'proposed-recommendation',
        decision: 'pending',
      })),
    })
  }

  return (
    <Card>
      <CardHeader
        title={<span className="inline-flex items-center gap-2"><Sparkles className="size-4 text-accent" aria-hidden="true" /> Evidence-based interventions</span>}
        description="Recommendations retrieved from comparable historical cases. Management must accept, modify or reject each one with a justification."
        action={<Button size="sm" variant="outline" onClick={generate}>{g.interventions.length ? 'Regenerate' : 'Generate recommendations'}</Button>}
      />
      <div className="flex flex-col gap-4 px-5 py-4">
        <Notice tone="warning">
          Historical outcomes are documented responses, not proof that an intervention caused resolution. Similarity scores are heuristic.
        </Notice>
        {g.interventions.length === 0 && <p className="text-sm text-muted-foreground">No recommendations generated yet.</p>}
        {g.interventions.map((iv) => {
          const hc = HISTORICAL_CASES.find((h) => iv.basedOnCaseIds.includes(h.id))
          const sim = similar.find((s) => s.id === hc?.id)?.similarity
          return (
            <div key={iv.id} className="flex flex-col gap-2 rounded-md border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-medium">{iv.title}</p>
                <div className="flex flex-wrap gap-1">
                  {sim !== undefined && <Badge tone="blue">{Math.round(sim * 100)}% similar</Badge>}
                  <Badge tone={iv.decision === 'accepted' ? 'success' : iv.decision === 'rejected' ? 'danger' : iv.decision === 'modified' ? 'blue' : 'neutral'}>{iv.decision}</Badge>
                  {iv.convertedToPlan && <Badge tone="success">In action plan</Badge>}
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{iv.description}</p>
              {hc && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Source:{' '}
                  <a href={hc.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-accent hover:underline">
                    {hc.sourceTitle} <ExternalLink className="size-3" aria-hidden="true" />
                  </a>{' '}
                  · {hc.verification} · Limitations: {hc.limitations}
                </p>
              )}
              {iv.justification && <p className="text-xs">Justification ({iv.decidedBy}): {iv.justification}</p>}

              {deciding?.id === iv.id ? (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    dispatch({ type: 'DECIDE_INTERVENTION', id: g.id, interventionId: iv.id, decision: deciding.decision, justification, description: deciding.decision === 'modified' ? modified : undefined })
                    setDeciding(null)
                    setJustification('')
                  }}
                >
                  {deciding.decision === 'modified' && (
                    <Field label="Modified intervention" htmlFor={`mod-${iv.id}`}>
                      <Textarea id={`mod-${iv.id}`} rows={3} value={modified} onChange={(e) => setModified(e.target.value)} required />
                    </Field>
                  )}
                  <Field label={`Justification for ${deciding.decision}`} htmlFor={`j-${iv.id}`}>
                    <Textarea id={`j-${iv.id}`} rows={2} value={justification} onChange={(e) => setJustification(e.target.value)} required />
                  </Field>
                  <div className="flex gap-2">
                    <Button size="sm" type="submit">Record decision</Button>
                    <Button size="sm" variant="ghost" type="button" onClick={() => setDeciding(null)}>Cancel</Button>
                  </div>
                </form>
              ) : converting === iv.id ? (
                <form
                  className="flex flex-wrap items-end gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    dispatch({ type: 'CONVERT_INTERVENTION', id: g.id, interventionId: iv.id, stakeholderId: owner, dueDate: due })
                    setConverting(null)
                  }}
                >
                  <Field label="Owner" htmlFor={`o-${iv.id}`}>
                    <Select id={`o-${iv.id}`} value={owner} onChange={(e) => setOwner(e.target.value)}>
                      {STAKEHOLDERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Due" htmlFor={`d-${iv.id}`}>
                    <Input id={`d-${iv.id}`} type="date" value={due} onChange={(e) => setDue(e.target.value)} />
                  </Field>
                  <Button size="sm" type="submit">Create commitment</Button>
                  <Button size="sm" variant="ghost" type="button" onClick={() => setConverting(null)}>Cancel</Button>
                </form>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {iv.decision === 'pending' ? (
                    <>
                      <Button size="sm" onClick={() => setDeciding({ id: iv.id, decision: 'accepted' })}>Accept</Button>
                      <Button size="sm" variant="outline" onClick={() => { setDeciding({ id: iv.id, decision: 'modified' }); setModified(iv.description) }}>Modify</Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeciding({ id: iv.id, decision: 'rejected' })}>Reject</Button>
                    </>
                  ) : (
                    (iv.decision === 'accepted' || iv.decision === 'modified') && !iv.convertedToPlan && (
                      <Button size="sm" variant="outline" onClick={() => setConverting(iv.id)}>Convert to action plan</Button>
                    )
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
