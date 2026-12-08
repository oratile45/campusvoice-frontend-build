'use client'

import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Card, CardHeader, Field, Input, Modal, Textarea } from '@/components/ui-kit'
import { useStore } from '@/lib/store'
import { formatDateTime, uid } from '@/lib/format'

export function MeetingsPanel() {
  const { state, dispatch } = useStore()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('2026-12-15T10:00')
  const [participants, setParticipants] = useState('SRC Executive, Dean of Students')
  const [agenda, setAgenda] = useState('')
  const [notesFor, setNotesFor] = useState<string | null>(null)
  const [notes, setNotes] = useState('')

  const sorted = [...state.meetings].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <Card>
      <CardHeader
        title="Engagement meetings"
        description="Agendas, participants and minutes linked to collective concerns."
        action={<Button size="sm" onClick={() => setOpen(true)}><CalendarPlus aria-hidden="true" /> Schedule</Button>}
      />
      <ul className="divide-y divide-border">
        {sorted.map((m) => (
          <li key={m.id} className="flex flex-col gap-2 px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-sm font-medium">{m.title}</span>
                <span className="text-xs text-muted-foreground">{formatDateTime(m.date)} · {m.participants.join(', ')}</span>
              </div>
              <Badge tone={m.notes ? 'success' : 'blue'}>{m.notes ? 'Minuted' : 'Upcoming'}</Badge>
            </div>
            <ol className="list-decimal pl-5 text-sm text-muted-foreground">
              {m.agenda.map((a) => <li key={a}>{a}</li>)}
            </ol>
            {notesFor === m.id ? (
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  dispatch({ type: 'UPDATE_MEETING_NOTES', meetingId: m.id, notes })
                  setNotesFor(null)
                }}
              >
                <label htmlFor={`n-${m.id}`} className="sr-only">Minutes</label>
                <Textarea id={`n-${m.id}`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                <div className="flex gap-2">
                  <Button size="sm" type="submit">Save minutes</Button>
                  <Button size="sm" variant="ghost" type="button" onClick={() => setNotesFor(null)}>Cancel</Button>
                </div>
              </form>
            ) : (
              <>
                {m.notes && <p className="rounded-md bg-muted px-3 py-2 text-sm leading-relaxed">{m.notes}</p>}
                <Button size="sm" variant="outline" className="w-fit" onClick={() => { setNotesFor(m.id); setNotes(m.notes ?? '') }}>
                  {m.notes ? 'Edit minutes' : 'Add minutes'}
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Schedule engagement"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              disabled={!title}
              onClick={() => {
                dispatch({
                  type: 'ADD_MEETING',
                  meeting: { id: uid('mt'), title, date, participants: participants.split(',').map((s) => s.trim()).filter(Boolean), agenda: agenda.split('\n').map((s) => s.trim()).filter(Boolean), collectiveIds: [] },
                })
                setOpen(false)
                setTitle('')
                setAgenda('')
              }}
            >
              Schedule
            </Button>
          </>
        }
      >
        <Field label="Title" htmlFor="mt-title"><Input id="mt-title" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Date & time" htmlFor="mt-date"><Input id="mt-date" type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Participants" htmlFor="mt-p" hint="Comma separated"><Input id="mt-p" value={participants} onChange={(e) => setParticipants(e.target.value)} /></Field>
        <Field label="Agenda" htmlFor="mt-a" hint="One item per line"><Textarea id="mt-a" rows={4} value={agenda} onChange={(e) => setAgenda(e.target.value)} /></Field>
      </Modal>
    </Card>
  )
}
