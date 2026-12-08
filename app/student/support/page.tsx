'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Lock, Phone, Scale, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, Field, Notice, PageHeader, Select, Textarea } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { buildGrievance } from '@/lib/services/grievances'
import type { GrievanceCategory } from '@/lib/types'

const HELPLINES = [
  { name: 'SAPS emergency', number: '10111' },
  { name: 'GBV Command Centre (24h)', number: '0800 428 428' },
  { name: 'SADAG Suicide Crisis Line', number: '0800 567 567' },
  { name: 'Higher Health 24h helpline', number: '0800 36 36 36' },
]

const RIGHTS = [
  { title: 'Your right to be heard', body: 'Every concern you raise must be acknowledged and responded to by the responsible office within a published timeframe.' },
  { title: 'Privacy & POPIA', body: 'Your personal information is processed under the Protection of Personal Information Act. You can request access to, or correction of, your data.' },
  { title: 'Confidential reporting', body: 'Sensitive concerns are seen only by authorised specialist personnel. They are never shared with the SRC, other students, or analytics.' },
  { title: 'Peaceful protest', body: 'Section 17 of the Constitution protects the right to assemble peacefully and unarmed. CampusVoice supports dialogue alongside — not instead of — that right.' },
  { title: 'Escalation', body: 'If a commitment is missed, your case is escalated automatically. You may also approach the University Ombud independently.' },
]

export default function SupportPage() {
  const { state, dispatch } = useStore()
  const [type, setType] = useState<GrievanceCategory>('gbv')
  const [text, setText] = useState('')
  const [contact, setContact] = useState('in-app')
  const [urgent, setUrgent] = useState(false)
  const [ref, setRef] = useState<string | null>(null)

  return (
    <>
      <PageHeader title="Support & rights" description="Confidential assistance, emergency contacts and information about your rights." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title={<span className="inline-flex items-center gap-2"><Lock className="size-4 text-warning" aria-hidden="true" /> Confidential assistance</span>}
            description="For gender-based violence, harassment, discrimination, personal safety or mental health concerns."
          />
          <div className="flex flex-col gap-4 px-5 py-4">
            <Notice tone="warning" title="If you are in immediate danger">
              Call SAPS on 10111 or the GBV Command Centre on 0800 428 428. CampusVoice is not an emergency service.
            </Notice>
            {ref ? (
              <Notice tone="success" title={`Received — reference ${ref}`}>
                A specialist from Student Counselling &amp; Support Services will contact you through your chosen method within 24 hours. Only authorised personnel can see this case.{' '}
                <Link href="/student/concerns" className="font-medium text-accent hover:underline">View in My Concerns</Link>
              </Notice>
            ) : (
              <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  const g = buildGrievance(
                    { title: 'Confidential concern', description: text, categories: [type], universityId: 'spu', campus: 'Central Campus', department: 'Campus Health', stakeholderIds: ['support-services'], confidential: true, urgent },
                    state.grievances,
                  )
                  dispatch({ type: 'SUBMIT_GRIEVANCE', grievance: g })
                  setRef(g.reference)
                }}
              >
                <Field label="Type of concern" htmlFor="c-type">
                  <Select id="c-type" value={type} onChange={(e) => setType(e.target.value as GrievanceCategory)}>
                    <option value="gbv">Gender-based violence</option>
                    <option value="discrimination">Harassment or discrimination</option>
                    <option value="safety">Personal safety</option>
                    <option value="mental-health">Mental health support</option>
                  </Select>
                </Field>
                <Field label="Tell us as much or as little as you're comfortable with" htmlFor="c-text" hint="This text is never stored in your browser and is visible only to specialist staff.">
                  <Textarea id="c-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} required />
                </Field>
                <Field label="How should we contact you?" htmlFor="c-contact">
                  <Select id="c-contact" value={contact} onChange={(e) => setContact(e.target.value)}>
                    <option value="in-app">In-app message only</option>
                    <option value="phone">Phone call</option>
                    <option value="in-person">In-person appointment</option>
                  </Select>
                </Field>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="mt-1 size-4 accent-accent" />
                  I need help urgently (within hours, not days)
                </label>
                <Button type="submit" className="w-fit">
                  <ShieldCheck aria-hidden="true" /> Submit confidentially
                </Button>
              </form>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={<span className="inline-flex items-center gap-2"><Phone className="size-4" aria-hidden="true" /> Helplines</span>} />
          <ul className="flex flex-col divide-y divide-border">
            {HELPLINES.map((h) => (
              <li key={h.name} className="flex items-center justify-between gap-2 px-5 py-3">
                <span className="text-sm">{h.name}</span>
                <a href={`tel:${h.number.replace(/\s/g, '')}`} className="text-sm font-semibold tabular-nums text-accent hover:underline">{h.number}</a>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <section id="rights" className="mt-8 scroll-mt-20">
        <h2 className="flex items-center gap-2 pb-3 text-base font-semibold">
          <Scale className="size-4" aria-hidden="true" /> Rights &amp; awareness
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {RIGHTS.map((r) => (
            <Card key={r.title} className="flex flex-col gap-1.5 p-5">
              <h3 className="text-sm font-semibold">{r.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{r.body}</p>
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}
