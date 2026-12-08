'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, Field, PriorityBadge, Select, Textarea } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { computePriority } from '@/lib/services/priority'
import type { Grievance, PriorityLevel } from '@/lib/types'

export function PriorityPanel({ g, canOverride }: { g: Grievance; canOverride: boolean }) {
  const { dispatch } = useStore()
  const p = computePriority(g)
  const [editing, setEditing] = useState(false)
  const [level, setLevel] = useState<PriorityLevel>(p.level)
  const [why, setWhy] = useState('')

  return (
    <Card>
      <CardHeader
        title="Priority"
        description={`Score ${p.score}/100 · computed ${p.computedLevel}${p.overridden ? ' · manually overridden' : ''}`}
        action={<PriorityBadge level={p.level} />}
      />
      <div className="flex flex-col gap-3 px-5 py-4">
        <ul className="flex flex-col gap-2">
          {p.items.map((i) => (
            <li key={i.key} className="flex flex-col gap-1" title={i.note}>
              <div className="flex justify-between text-xs">
                <span>{i.label}</span>
                <span className="tabular-nums text-muted-foreground">{i.value}/{i.max} × {i.weight}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(i.value / i.max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        {g.priorityOverride && (
          <p className="rounded-md bg-muted px-3 py-2 text-xs leading-relaxed">
            Override by {g.priorityOverride.by}: {g.priorityOverride.justification}
          </p>
        )}
        {canOverride &&
          (editing ? (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                dispatch({ type: 'OVERRIDE_PRIORITY', id: g.id, level, justification: why })
                setEditing(false)
                setWhy('')
              }}
            >
              <Field label="Priority level" htmlFor="pl">
                <Select id="pl" value={level} onChange={(e) => setLevel(e.target.value as PriorityLevel)}>
                  {(['Immediate', 'High', 'Medium', 'Low'] as const).map((l) => <option key={l}>{l}</option>)}
                </Select>
              </Field>
              <Field label="Justification (audited)" htmlFor="pj">
                <Textarea id="pj" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} required />
              </Field>
              <div className="flex gap-2">
                <Button size="sm" type="submit">Save override</Button>
                <Button size="sm" variant="ghost" type="button" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <Button size="sm" variant="outline" className="w-fit" onClick={() => setEditing(true)}>Override priority</Button>
          ))}
      </div>
    </Card>
  )
}
