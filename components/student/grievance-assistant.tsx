'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Bot, CheckCircle2, Paperclip, Save, Send, UserRound, Lock, LifeBuoy, Headset } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Card, Field, Input, Notice, Select, Textarea } from '@/components/ui-kit'
import { CATEGORIES, UNIVERSITIES, categoryLabel, stakeholderName, STAKEHOLDERS } from '@/lib/reference-data'
import { classifyGrievance, type ClassificationResult } from '@/lib/services/nlp'
import { buildGrievance } from '@/lib/services/grievances'
import { useStore } from '@/lib/store'
import { formatDateTime } from '@/lib/format'
import type { GrievanceCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ChatMessage {
  id: number
  from: 'bot' | 'user'
  text: string
}

const GREETING = "Hello! I'm CampusVoice. How can I help you today?"
const EXAMPLE = 'My NSFAS allowance has not been paid, and I cannot afford accommodation.'

const DEPT_FOR: Partial<Record<GrievanceCategory, string>> = {
  funding: 'Financial Aid',
  'debt-exclusion': 'Student Finance',
  accommodation: 'Residence Services',
  registration: 'Registrar',
  academic: 'Faculty Office',
}

export function GrievanceAssistant() {
  const { state, dispatch } = useStore()
  const router = useRouter()
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, from: 'bot', text: GREETING }])
  const [input, setInput] = useState(state.draft?.text ?? '')
  const [thinking, setThinking] = useState(false)
  const [result, setResult] = useState<ClassificationResult | null>(null)
  const [description, setDescription] = useState('')
  const [cats, setCats] = useState<GrievanceCategory[]>([])
  const [stakeholders, setStakeholders] = useState<string[]>([])
  const [title, setTitle] = useState('')
  const [universityId, setUniversityId] = useState('spu')
  const [campus, setCampus] = useState('Central Campus')
  const [files, setFiles] = useState<string[]>([])
  const [confirmed, setConfirmed] = useState(false)
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [savedNote, setSavedNote] = useState<string | null>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, thinking, result])

  const push = (from: ChatMessage['from'], text: string) =>
    setMessages((m) => [...m, { id: nextId.current++, from, text }])

  async function send(text: string) {
    const t = text.trim()
    if (!t || thinking) return
    push('user', t)
    setInput('')
    const full = description ? `${description} ${t}` : t
    setDescription(full)
    setThinking(true)
    const r = await classifyGrievance(full)
    setThinking(false)
    setResult(r)
    const all = [r.primary, ...r.secondary]
    setCats(all)
    setStakeholders(r.stakeholderIds)
    setTitle(full.length > 70 ? `${full.slice(0, 67)}…` : full)
    setConfirmed(false)
    if (r.sensitive) {
      push(
        'bot',
        'Thank you for trusting me with this. It sounds like it may involve your safety or wellbeing. I can route this through the confidential pathway so only specialist staff see it. I am not a counsellor — if you are in danger, please call SAPS on 10111 or the GBV Command Centre on 0800 428 428.',
      )
    } else {
      push(
        'bot',
        `Thank you. I have suggested how to classify this below — please check it and correct anything I got wrong. ${r.followUpQuestions[0] ?? ''}`,
      )
    }
  }

  function toggleCat(c: GrievanceCategory) {
    setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
    setConfirmed(false)
  }

  function toggleStakeholder(s: string) {
    setStakeholders((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  function saveDraft() {
    const text = description || input
    if (!text.trim()) return
    dispatch({ type: 'SAVE_DRAFT', draft: { text, savedAt: new Date().toISOString() } })
    setSavedNote('Draft saved on this device. Drafts never include attachments.')
  }

  function submit() {
    if (!cats.length) return
    const g = buildGrievance(
      {
        title: title || 'Student concern',
        description,
        categories: cats,
        universityId,
        campus,
        department: DEPT_FOR[cats[0]] ?? 'Student Affairs',
        stakeholderIds: stakeholders.length ? stakeholders : ['dean-students'],
        attachments: files,
        confidential: result?.sensitive,
      },
      state.grievances,
    )
    dispatch({ type: 'SUBMIT_GRIEVANCE', grievance: g })
    setSubmitted(g.id)
    push('bot', `Your concern has been submitted. Your reference number is ${g.reference}. You can track it from My Concerns.`)
  }

  function guidanceOnly() {
    push('user', 'I just want guidance for now, not a formal report.')
    push(
      'bot',
      `That's fine — nothing has been submitted. Based on what you described, you could start with: ${result?.pathway ?? 'the Dean of Students office'}. You can visit Support & Rights for contact details, or come back and submit a formal concern at any time.`,
    )
  }

  function humanHelp() {
    push('user', 'I would like to speak to a person.')
    push(
      'bot',
      'I have noted that you want human assistance. In the full platform, a Student Affairs officer would contact you within one working day. You can also visit your SRC office or Student Counselling directly.',
    )
  }

  const uni = UNIVERSITIES.find((u) => u.id === universityId)!
  const submittedRef = submitted ? state.grievances.find((g) => g.id === submitted)?.reference : null

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="flex min-h-[32rem] flex-col lg:col-span-3">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
          <div className="flex items-center gap-2">
            <Bot className="size-4 text-accent" aria-hidden="true" />
            <p className="text-sm font-semibold">CampusVoice Assistant</p>
          </div>
          <Badge tone="blue">Simulated prototype — no AI model connected</Badge>
        </div>

        <div ref={logRef} className="flex max-h-[28rem] flex-1 flex-col gap-3 overflow-y-auto px-5 py-4" role="log" aria-live="polite" aria-label="Conversation">
          {messages.map((m) => (
            <div key={m.id} className={cn('flex gap-2', m.from === 'user' && 'flex-row-reverse')}>
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full',
                  m.from === 'bot' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground',
                )}
              >
                {m.from === 'bot' ? <Bot className="size-3.5" /> : <UserRound className="size-3.5" />}
              </span>
              <p
                className={cn(
                  'max-w-[80%] rounded-lg px-3 py-2 text-sm leading-relaxed',
                  m.from === 'bot' ? 'bg-muted text-foreground' : 'bg-primary text-primary-foreground',
                )}
              >
                <span className="sr-only">{m.from === 'bot' ? 'CampusVoice: ' : 'You: '}</span>
                {m.text}
              </p>
            </div>
          ))}
          {thinking && (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Analysing your concern (simulated NLP)…
            </p>
          )}
          {messages.length === 1 && !thinking && (
            <button
              type="button"
              onClick={() => setInput(EXAMPLE)}
              className="w-fit rounded-md border border-dashed border-border px-3 py-2 text-left text-sm text-muted-foreground hover:border-accent hover:text-foreground"
            >
              Try an example: &quot;{EXAMPLE}&quot;
            </button>
          )}
        </div>

        <form
          className="flex flex-col gap-2 border-t border-border p-3"
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
        >
          <label htmlFor="chat-input" className="sr-only">
            Describe your concern
          </label>
          <Textarea
            id="chat-input"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={result ? 'Add more detail or answer the follow-up question…' : 'Describe your concern in your own words…'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                e.preventDefault()
                send(input)
              }
            }}
            disabled={!!submitted}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={!input.trim() || thinking || !!submitted}>
              <Send aria-hidden="true" />
              Send
            </Button>
            <Button type="button" variant="outline" onClick={saveDraft} disabled={!!submitted}>
              <Save aria-hidden="true" />
              Save draft
            </Button>
            <Button type="button" variant="ghost" onClick={humanHelp}>
              <Headset aria-hidden="true" />
              Talk to a person
            </Button>
            {result && !submitted && (
              <Button type="button" variant="ghost" onClick={guidanceOnly}>
                <LifeBuoy aria-hidden="true" />
                Guidance only
              </Button>
            )}
          </div>
          {savedNote && <p className="text-xs text-success" role="status">{savedNote}</p>}
          {state.draft && !result && (
            <p className="text-xs text-muted-foreground">Draft from {formatDateTime(state.draft.savedAt)} restored.</p>
          )}
        </form>
      </Card>

      <div className="flex flex-col gap-4 lg:col-span-2">
        {!result && (
          <Card className="flex flex-col gap-3 p-5">
            <p className="text-sm font-semibold">How this works</p>
            <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Describe your concern naturally.</li>
              <li>CampusVoice suggests categories and responsible offices.</li>
              <li>You review, correct and confirm before anything is submitted.</li>
            </ol>
            <Notice tone="info">
              Concerns involving GBV, harassment, discrimination or personal safety are automatically routed to the
              confidential pathway and never shown publicly.{' '}
              <Link href="/student/support" className="font-medium text-accent hover:underline">
                Go to confidential assistance
              </Link>
            </Notice>
          </Card>
        )}

        {result && (
          <Card className="flex flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-3">
              <p className="text-sm font-semibold">Review classification</p>
              {result.sensitive ? (
                <Badge tone="warning">
                  <Lock className="size-3" aria-hidden="true" /> Confidential pathway
                </Badge>
              ) : (
                <Badge tone="neutral">Simulated output</Badge>
              )}
            </div>
            <div className="flex flex-col gap-4 px-5 py-4">
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Primary grievance</dt>
                  <dd className="font-medium">
                    {categoryLabel(result.primary)}{' '}
                    <span className="text-xs text-muted-foreground">
                      ({Math.round(result.scores[0].confidence * 100)}% simulated confidence)
                    </span>
                  </dd>
                </div>
                {result.secondary.length > 0 && (
                  <div>
                    <dt className="text-xs text-muted-foreground">Secondary grievance</dt>
                    <dd className="font-medium">{result.secondary.map(categoryLabel).join(', ')}</dd>
                  </div>
                )}
                {result.supportNeeds.length > 0 && (
                  <div>
                    <dt className="text-xs text-muted-foreground">Additional support need</dt>
                    <dd className="font-medium">{result.supportNeeds.join(', ')}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-muted-foreground">Potential responsible stakeholders</dt>
                  <dd className="font-medium">{result.stakeholderIds.map(stakeholderName).join(', ')}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Recommended support pathway</dt>
                  <dd className="font-medium">{result.pathway}</dd>
                </div>
                {result.entities.length > 0 && (
                  <div>
                    <dt className="text-xs text-muted-foreground">Entities detected</dt>
                    <dd className="flex flex-wrap gap-1 pt-1">
                      {result.entities.map((e) => (
                        <Badge key={e.type + e.value}>
                          {e.type}: {e.value}
                        </Badge>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              <fieldset className="flex flex-col gap-2" disabled={!!submitted}>
                <legend className="pb-1 text-sm font-medium">Correct the categories (select all that apply)</legend>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => {
                    const on = cats.includes(c.id)
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleCat(c.id)}
                        className={cn(
                          'rounded-md border px-2 py-1 text-xs',
                          on ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-card text-foreground hover:border-accent/50',
                        )}
                      >
                        {c.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <fieldset className="flex flex-col gap-2" disabled={!!submitted}>
                <legend className="pb-1 text-sm font-medium">Offices to involve</legend>
                <div className="flex flex-wrap gap-1.5">
                  {STAKEHOLDERS.filter((s) => s.id !== 'src').map((s) => {
                    const on = stakeholders.includes(s.id)
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleStakeholder(s.id)}
                        className={cn(
                          'rounded-md border px-2 py-1 text-xs',
                          on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary/40',
                        )}
                      >
                        {s.name}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <Field label="Short title" htmlFor="g-title">
                <Input id="g-title" value={title} onChange={(e) => setTitle(e.target.value)} disabled={!!submitted} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="University" htmlFor="g-uni">
                  <Select
                    id="g-uni"
                    value={universityId}
                    disabled={!!submitted}
                    onChange={(e) => {
                      setUniversityId(e.target.value)
                      setCampus(UNIVERSITIES.find((u) => u.id === e.target.value)!.campuses[0])
                    }}
                  >
                    {UNIVERSITIES.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Campus" htmlFor="g-campus">
                  <Select id="g-campus" value={campus} onChange={(e) => setCampus(e.target.value)} disabled={!!submitted}>
                    {uni.campuses.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label="Supporting attachments (optional)" htmlFor="g-files" hint="Attachments are restricted to assigned stakeholders. Only file names are kept in this prototype.">
                <label
                  htmlFor="g-files"
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-3 py-2 text-sm text-muted-foreground hover:border-accent"
                >
                  <Paperclip className="size-4" aria-hidden="true" />
                  {files.length ? files.join(', ') : 'Choose files'}
                </label>
                <input
                  id="g-files"
                  type="file"
                  multiple
                  className="sr-only"
                  disabled={!!submitted}
                  onChange={(e) => setFiles(Array.from(e.target.files ?? []).map((f) => f.name))}
                />
              </Field>

              {submitted ? (
                <Notice tone="success" title={`Submitted — reference ${submittedRef}`}>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button size="sm" onClick={() => router.push(`/student/concerns/${submitted}`)}>
                      Track this concern
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setMessages([{ id: 0, from: 'bot', text: GREETING }])
                        setResult(null)
                        setDescription('')
                        setSubmitted(null)
                        setFiles([])
                      }}
                    >
                      Report another
                    </Button>
                  </div>
                </Notice>
              ) : (
                <div className="flex flex-col gap-3">
                  <label className="flex items-start gap-2 text-sm leading-relaxed">
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={(e) => setConfirmed(e.target.checked)}
                      className="mt-1 size-4 accent-accent"
                    />
                    I confirm this classification is correct and consent to sharing my concern with the selected
                    offices only.
                  </label>
                  <Button onClick={submit} disabled={!confirmed || cats.length === 0}>
                    <CheckCircle2 aria-hidden="true" />
                    Submit concern
                  </Button>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
