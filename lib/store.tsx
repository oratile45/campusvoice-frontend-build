'use client'

import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { addDays, nowIso, uid } from './format'
import {
  SEED_AUDIT,
  SEED_COLLECTIVE,
  SEED_GRIEVANCES,
  SEED_MEETINGS,
  SEED_MEMORANDA,
  SEED_NOTIFICATIONS,
} from './mock-data'
import { ROLES } from './roles'
import { DEMO_STUDENT_ID, TODAY, stakeholderName } from './reference-data'
import type {
  AuditEntry,
  CollectiveGrievance,
  CommitmentStatus,
  ExternalOrgId,
  Grievance,
  GrievanceStatus,
  Intervention,
  InterventionDecision,
  Meeting,
  Memorandum,
  Notification,
  NotificationPreferences,
  PriorityLevel,
  RoleId,
  Visibility,
} from './types'

const STORAGE_KEY = 'campusvoice-demo-v1'

export interface ChatDraft {
  text: string
  savedAt: string
}

export interface AppState {
  role: RoleId | null
  externalOrg: ExternalOrgId
  grievances: Grievance[]
  collective: CollectiveGrievance[]
  participation: Record<string, { note?: string; joinedAt: string }>
  notifications: Notification[]
  meetings: Meeting[]
  memoranda: Memorandum[]
  audit: AuditEntry[]
  preferences: NotificationPreferences
  draft: ChatDraft | null
}

const seedState = (): AppState => ({
  role: null,
  externalOrg: 'nsfas',
  grievances: SEED_GRIEVANCES.map((g) => {
    const cg = SEED_COLLECTIVE.find((c) => c.id === g.collectiveId)
    return cg ? { ...g, affectedCount: cg.affectedCount } : g
  }),
  collective: SEED_COLLECTIVE,
  participation: { 'cg-001': { joinedAt: '2026-11-18T09:15:00' } },
  notifications: SEED_NOTIFICATIONS,
  meetings: SEED_MEETINGS,
  memoranda: SEED_MEMORANDA,
  audit: SEED_AUDIT,
  preferences: { inApp: true, email: false, sms: false, ussd: false, digest: 'instant' },
  draft: null,
})

type Action =
  | { type: 'HYDRATE'; state: AppState }
  | { type: 'RESET' }
  | { type: 'SET_ROLE'; role: RoleId | null; externalOrg?: ExternalOrgId }
  | { type: 'SUBMIT_GRIEVANCE'; grievance: Grievance }
  | { type: 'UPDATE_STATUS'; id: string; status: GrievanceStatus; note: string; visibility: Visibility }
  | { type: 'ASSIGN'; id: string; stakeholderId: string; role: 'responsible' | 'supporting'; deadline: string }
  | { type: 'ACKNOWLEDGE_ASSIGNMENT'; id: string; stakeholderId: string }
  | { type: 'ADD_COMMITMENT'; id: string; stakeholderId: string; description: string; dueDate: string }
  | { type: 'UPDATE_COMMITMENT'; id: string; commitmentId: string; status: CommitmentStatus; evidence?: string }
  | { type: 'ADD_MESSAGE'; id: string; body: string; stakeholderId?: string }
  | { type: 'ADD_TIMELINE'; id: string; title: string; detail?: string; visibility: Visibility }
  | { type: 'ESCALATE'; id: string; toStakeholderId: string; reason: string }
  | { type: 'OVERRIDE_PRIORITY'; id: string; level: PriorityLevel; justification: string }
  | { type: 'SET_INTERVENTIONS'; id: string; interventions: Intervention[] }
  | { type: 'DECIDE_INTERVENTION'; id: string; interventionId: string; decision: InterventionDecision; justification: string; description?: string }
  | { type: 'CONVERT_INTERVENTION'; id: string; interventionId: string; stakeholderId: string; dueDate: string }
  | { type: 'STUDENT_FEEDBACK'; id: string; resolved: boolean; comment?: string }
  | { type: 'JOIN_COLLECTIVE'; collectiveId: string; note?: string }
  | { type: 'WITHDRAW_COLLECTIVE'; collectiveId: string }
  | { type: 'MARK_READ'; notificationId: string }
  | { type: 'MARK_ALL_READ' }
  | { type: 'SET_PREFERENCES'; preferences: NotificationPreferences }
  | { type: 'SAVE_DRAFT'; draft: ChatDraft | null }
  | { type: 'ADD_MEETING'; meeting: Meeting }
  | { type: 'UPDATE_MEETING_NOTES'; meetingId: string; notes: string }
  | { type: 'SAVE_MEMO'; memo: Memorandum }
  | { type: 'RUN_ESCALATION_CHECK' }

function actorFor(state: AppState) {
  if (!state.role) return 'System'
  if (state.role === 'stakeholder') {
    const sid = state.externalOrg
    return `${stakeholderName(sid)} liaison`
  }
  return ROLES[state.role].demoUser
}

function notify(
  state: AppState,
  n: Omit<Notification, 'id' | 'at' | 'readBy'>,
): Notification[] {
  return [{ ...n, id: uid('n'), at: nowIso(), readBy: [] }, ...state.notifications]
}

function audit(state: AppState, action: string, target?: string): AuditEntry[] {
  return [
    { id: uid('au'), at: nowIso(), actor: actorFor(state), role: state.role ?? 'admin', action, target },
    ...state.audit,
  ].slice(0, 200)
}

function updateGrievance(state: AppState, id: string, fn: (g: Grievance) => Grievance): Grievance[] {
  return state.grievances.map((g) => (g.id === id ? fn(g) : g))
}

function syncCollective(state: AppState, grievances: Grievance[]): CollectiveGrievance[] {
  return state.collective.map((c) => {
    const g = grievances.find((x) => x.id === c.caseId)
    if (!g) return c
    const lastPublic = g.timeline.filter((t) => t.visibility === 'public').at(-1)
    return {
      ...c,
      status: g.status,
      latestPublicUpdate: lastPublic?.detail ?? lastPublic?.title ?? c.latestPublicUpdate,
    }
  })
}

const studentAudience = (g: Grievance): RoleId[] =>
  g.confidential ? ['student'] : g.collectiveId ? ['student', 'src'] : ['student']

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return action.state
    case 'RESET':
      return { ...seedState(), role: state.role, externalOrg: state.externalOrg }
    case 'SET_ROLE':
      return { ...state, role: action.role, externalOrg: action.externalOrg ?? state.externalOrg }

    case 'SUBMIT_GRIEVANCE': {
      const g = action.grievance
      return {
        ...state,
        grievances: [g, ...state.grievances],
        draft: null,
        notifications: notify(state, {
          type: 'acknowledgement',
          title: `Concern received: ${g.reference}`,
          body: g.confidential
            ? 'Your confidential concern has been received by specialist support. Only authorised personnel can view it.'
            : 'Your concern has been submitted and will be acknowledged by the responsible office.',
          audience: g.confidential ? ['student'] : ['student', 'management'],
          grievanceId: g.id,
        }),
        audit: audit(state, g.confidential ? 'Submitted confidential concern' : 'Submitted concern', g.reference),
      }
    }

    case 'UPDATE_STATUS': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        status: action.status,
        timeline: [
          ...g.timeline,
          { id: uid('t'), at: nowIso(), status: action.status, title: action.status, detail: action.note || undefined, actor: actorFor(state), visibility: action.visibility },
        ],
      }))
      const g = grievances.find((x) => x.id === action.id)!
      const visibleToStudent = action.visibility === 'public' || action.visibility === 'student'
      return {
        ...state,
        grievances,
        collective: syncCollective(state, grievances),
        notifications: visibleToStudent
          ? notify(state, {
              type: action.status.includes('Resolution') ? 'resolution' : 'status',
              title: `${g.reference}: ${action.status}`,
              body: action.note || `Status updated to ${action.status}.`,
              audience: studentAudience(g),
              grievanceId: g.id,
            })
          : state.notifications,
        audit: audit(state, `Status → ${action.status}`, g.reference),
      }
    }

    case 'ASSIGN': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        status: g.status === 'Submitted' || g.status === 'Acknowledged' || g.status === 'Under Review' ? 'Assigned' : g.status,
        assignments: [
          ...g.assignments.filter((a) => a.stakeholderId !== action.stakeholderId),
          { id: uid('a'), stakeholderId: action.stakeholderId, role: action.role, assignedAt: nowIso(), responseDeadline: action.deadline, acknowledged: false },
        ],
        timeline: [
          ...g.timeline,
          { id: uid('t'), at: nowIso(), status: 'Assigned', title: `${stakeholderName(action.stakeholderId)} added as ${action.role} stakeholder`, detail: `Response due ${action.deadline}.`, actor: actorFor(state), visibility: 'student' },
        ],
      }))
      const g = grievances.find((x) => x.id === action.id)!
      const ext = ['nsfas', 'dhet', 'accom-provider', 'ombud', 'support-services'].includes(action.stakeholderId)
      return {
        ...state,
        grievances,
        collective: syncCollective(state, grievances),
        notifications: notify(state, {
          type: 'assignment',
          title: `New assignment: ${g.reference}`,
          body: `${stakeholderName(action.stakeholderId)} assigned. Response due ${action.deadline}.`,
          audience: ext ? ['stakeholder', 'student'] : ['management', 'student'],
          externalOrgIds: ext ? [action.stakeholderId as ExternalOrgId] : undefined,
          grievanceId: g.id,
        }),
        audit: audit(state, `Assigned ${stakeholderName(action.stakeholderId)}`, g.reference),
      }
    }

    case 'ACKNOWLEDGE_ASSIGNMENT': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        status: g.status === 'Submitted' ? 'Acknowledged' : g.status,
        assignments: g.assignments.map((a) => (a.stakeholderId === action.stakeholderId ? { ...a, acknowledged: true } : a)),
        timeline: [
          ...g.timeline,
          { id: uid('t'), at: nowIso(), status: g.status === 'Submitted' ? 'Acknowledged' : undefined, title: `Acknowledged by ${stakeholderName(action.stakeholderId)}`, actor: actorFor(state), visibility: 'student' },
        ],
      }))
      const g = grievances.find((x) => x.id === action.id)!
      return {
        ...state,
        grievances,
        collective: syncCollective(state, grievances),
        notifications: notify(state, { type: 'acknowledgement', title: `${g.reference} acknowledged`, body: `${stakeholderName(action.stakeholderId)} has acknowledged the case.`, audience: [...studentAudience(g), 'management'], grievanceId: g.id }),
        audit: audit(state, 'Acknowledged referral', g.reference),
      }
    }

    case 'ADD_COMMITMENT': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        commitments: [
          ...g.commitments,
          { id: uid('c'), grievanceId: g.id, stakeholderId: action.stakeholderId, description: action.description, dueDate: action.dueDate, status: 'Promised', createdAt: TODAY },
        ],
        timeline: [
          ...g.timeline,
          { id: uid('t'), at: nowIso(), title: 'New commitment recorded', detail: `${stakeholderName(action.stakeholderId)}: ${action.description} (due ${action.dueDate})`, actor: actorFor(state), visibility: g.confidential ? 'restricted' : 'public' },
        ],
      }))
      const g = grievances.find((x) => x.id === action.id)!
      return {
        ...state,
        grievances,
        collective: syncCollective(state, grievances),
        notifications: notify(state, { type: 'commitment', title: `New commitment on ${g.reference}`, body: `${stakeholderName(action.stakeholderId)} committed: ${action.description}`, audience: [...studentAudience(g), 'management', 'stakeholder'], grievanceId: g.id }),
        audit: audit(state, 'Created commitment', g.reference),
      }
    }

    case 'UPDATE_COMMITMENT': {
      const grievances = updateGrievance(state, action.id, (g) => {
        const c = g.commitments.find((x) => x.id === action.commitmentId)
        return {
          ...g,
          commitments: g.commitments.map((x) => (x.id === action.commitmentId ? { ...x, status: action.status, evidence: action.evidence ?? x.evidence } : x)),
          timeline: [
            ...g.timeline,
            { id: uid('t'), at: nowIso(), title: `Commitment marked ${action.status}`, detail: c?.description, actor: actorFor(state), visibility: g.confidential ? 'restricted' : 'public' },
          ],
        }
      })
      const g = grievances.find((x) => x.id === action.id)!
      return { ...state, grievances, collective: syncCollective(state, grievances), audit: audit(state, `Commitment → ${action.status}`, g.reference) }
    }

    case 'ADD_MESSAGE': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        messages: [
          ...g.messages,
          { id: uid('m'), at: nowIso(), author: actorFor(state), authorRole: state.role ?? 'management', stakeholderId: action.stakeholderId, body: action.body },
        ],
      }))
      return { ...state, grievances }
    }

    case 'ADD_TIMELINE': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        timeline: [...g.timeline, { id: uid('t'), at: nowIso(), title: action.title, detail: action.detail, actor: actorFor(state), visibility: action.visibility }],
      }))
      return { ...state, grievances, collective: syncCollective(state, grievances) }
    }

    case 'ESCALATE': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        status: 'Escalated',
        assignments: g.assignments.some((a) => a.stakeholderId === action.toStakeholderId)
          ? g.assignments
          : [...g.assignments, { id: uid('a'), stakeholderId: action.toStakeholderId, role: 'supporting', assignedAt: nowIso(), responseDeadline: addDays(TODAY, 7), acknowledged: false }],
        timeline: [
          ...g.timeline,
          { id: uid('t'), at: nowIso(), status: 'Escalated', title: `Escalated to ${stakeholderName(action.toStakeholderId)}`, detail: action.reason, actor: actorFor(state), visibility: g.confidential ? 'restricted' : 'public' },
        ],
      }))
      const g = grievances.find((x) => x.id === action.id)!
      const ext = ['nsfas', 'dhet', 'accom-provider', 'ombud', 'support-services'].includes(action.toStakeholderId)
      return {
        ...state,
        grievances,
        collective: syncCollective(state, grievances),
        notifications: notify(state, {
          type: 'escalation',
          title: `${g.reference} escalated`,
          body: `Escalated to ${stakeholderName(action.toStakeholderId)}: ${action.reason}`,
          audience: ['management', 'src', 'student', ...(ext ? (['stakeholder'] as RoleId[]) : [])],
          externalOrgIds: ext ? [action.toStakeholderId as ExternalOrgId] : undefined,
          grievanceId: g.id,
        }),
        audit: audit(state, `Escalated to ${stakeholderName(action.toStakeholderId)}`, g.reference),
      }
    }

    case 'OVERRIDE_PRIORITY': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        priorityOverride: { level: action.level, justification: action.justification, by: actorFor(state), at: nowIso() },
      }))
      const g = grievances.find((x) => x.id === action.id)!
      return { ...state, grievances, audit: audit(state, `Priority override → ${action.level}: ${action.justification}`, g.reference) }
    }

    case 'SET_INTERVENTIONS':
      return { ...state, grievances: updateGrievance(state, action.id, (g) => ({ ...g, interventions: action.interventions })) }

    case 'DECIDE_INTERVENTION': {
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        interventions: g.interventions.map((i) =>
          i.id === action.interventionId
            ? { ...i, decision: action.decision, justification: action.justification, decidedBy: actorFor(state), decidedAt: nowIso(), description: action.description ?? i.description }
            : i,
        ),
      }))
      const g = grievances.find((x) => x.id === action.id)!
      return { ...state, grievances, audit: audit(state, `Intervention ${action.decision}: ${action.justification}`, g.reference) }
    }

    case 'CONVERT_INTERVENTION': {
      const grievances = updateGrievance(state, action.id, (g) => {
        const iv = g.interventions.find((i) => i.id === action.interventionId)
        if (!iv) return g
        return {
          ...g,
          status: 'Intervention Proposed',
          interventions: g.interventions.map((i) => (i.id === iv.id ? { ...i, convertedToPlan: true } : i)),
          commitments: [
            ...g.commitments,
            { id: uid('c'), grievanceId: g.id, stakeholderId: action.stakeholderId, description: iv.title, dueDate: action.dueDate, status: 'Promised', createdAt: TODAY },
          ],
          timeline: [
            ...g.timeline,
            { id: uid('t'), at: nowIso(), status: 'Intervention Proposed', title: 'Intervention approved and added to action plan', detail: `${iv.title} — ${stakeholderName(action.stakeholderId)}, due ${action.dueDate}`, actor: actorFor(state), visibility: g.confidential ? 'restricted' : 'public' },
          ],
        }
      })
      const g = grievances.find((x) => x.id === action.id)!
      return {
        ...state,
        grievances,
        collective: syncCollective(state, grievances),
        notifications: notify(state, { type: 'status', title: `${g.reference}: intervention proposed`, body: 'An approved intervention has been added to the action plan.', audience: studentAudience(g), grievanceId: g.id }),
        audit: audit(state, 'Converted intervention to action plan', g.reference),
      }
    }

    case 'STUDENT_FEEDBACK': {
      const status: GrievanceStatus = action.resolved ? 'Resolved' : 'Reopened'
      const grievances = updateGrievance(state, action.id, (g) => ({
        ...g,
        status,
        studentFeedback: { resolved: action.resolved, comment: action.comment, at: nowIso() },
        commitments: action.resolved ? g.commitments.map((c) => (c.status === 'Implemented' ? { ...c, status: 'Verified' } : c)) : g.commitments,
        timeline: [
          ...g.timeline,
          { id: uid('t'), at: nowIso(), status, title: action.resolved ? 'Student confirmed resolution' : 'Student requested further assistance', detail: action.comment, actor: 'Student', visibility: 'student' },
        ],
      }))
      const g = grievances.find((x) => x.id === action.id)!
      return {
        ...state,
        grievances,
        collective: syncCollective(state, grievances),
        notifications: notify(state, { type: 'status', title: `${g.reference}: ${status}`, body: action.resolved ? 'Student confirmed the concern is resolved.' : 'Student has reopened the concern and requested further help.', audience: ['management'], grievanceId: g.id }),
        audit: audit(state, action.resolved ? 'Student confirmed resolution' : 'Student reopened case', g.reference),
      }
    }

    case 'JOIN_COLLECTIVE': {
      if (state.participation[action.collectiveId]) return state
      const c = state.collective.find((x) => x.id === action.collectiveId)!
      return {
        ...state,
        participation: { ...state.participation, [action.collectiveId]: { joinedAt: nowIso(), note: action.note } },
        collective: state.collective.map((x) => (x.id === action.collectiveId ? { ...x, affectedCount: x.affectedCount + 1 } : x)),
        grievances: updateGrievance(state, c.caseId, (g) => ({ ...g, affectedCount: (g.affectedCount ?? 0) + 1 })),
        audit: audit(state, 'Indicated affected by collective concern', c.title),
      }
    }

    case 'WITHDRAW_COLLECTIVE': {
      if (!state.participation[action.collectiveId]) return state
      const c = state.collective.find((x) => x.id === action.collectiveId)!
      const rest = { ...state.participation }
      delete rest[action.collectiveId]
      return {
        ...state,
        participation: rest,
        collective: state.collective.map((x) => (x.id === action.collectiveId ? { ...x, affectedCount: Math.max(0, x.affectedCount - 1) } : x)),
        grievances: updateGrievance(state, c.caseId, (g) => ({ ...g, affectedCount: Math.max(0, (g.affectedCount ?? 1) - 1) })),
        audit: audit(state, 'Withdrew collective participation', c.title),
      }
    }

    case 'MARK_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.notificationId && state.role && !n.readBy.includes(state.role) ? { ...n, readBy: [...n.readBy, state.role] } : n,
        ),
      }
    case 'MARK_ALL_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          state.role && !n.readBy.includes(state.role) ? { ...n, readBy: [...n.readBy, state.role] } : n,
        ),
      }
    case 'SET_PREFERENCES':
      return { ...state, preferences: action.preferences }
    case 'SAVE_DRAFT':
      return { ...state, draft: action.draft }
    case 'ADD_MEETING':
      return {
        ...state,
        meetings: [...state.meetings, action.meeting],
        notifications: notify(state, { type: 'meeting', title: `Meeting invitation: ${action.meeting.title}`, body: `Scheduled for ${action.meeting.date.replace('T', ' ')}.`, audience: ['src', 'management'] }),
        audit: audit(state, 'Scheduled engagement meeting', action.meeting.title),
      }
    case 'UPDATE_MEETING_NOTES':
      return { ...state, meetings: state.meetings.map((m) => (m.id === action.meetingId ? { ...m, notes: action.notes } : m)) }
    case 'SAVE_MEMO': {
      const exists = state.memoranda.some((m) => m.id === action.memo.id)
      return {
        ...state,
        memoranda: exists ? state.memoranda.map((m) => (m.id === action.memo.id ? action.memo : m)) : [action.memo, ...state.memoranda],
        notifications:
          action.memo.status === 'Submitted'
            ? notify(state, { type: 'meeting', title: 'SRC memorandum submitted', body: action.memo.title, audience: ['management', 'src'] })
            : state.notifications,
        audit: audit(state, `Memorandum ${action.memo.status}`, action.memo.title),
      }
    }

    case 'RUN_ESCALATION_CHECK': {
      let notifications = state.notifications
      let grievances = state.grievances
      state.grievances.forEach((g) => {
        if (g.status === 'Resolved') return
        g.commitments
          .filter((c) => c.status === 'Promised' && c.dueDate < TODAY)
          .forEach((c) => {
            const already = g.timeline.some((t) => t.title === 'Commitment overdue' && t.detail?.includes(c.description))
            if (already) return
            grievances = grievances.map((x) =>
              x.id === g.id
                ? { ...x, timeline: [...x.timeline, { id: uid('t'), at: nowIso(), title: 'Commitment overdue', detail: `${stakeholderName(c.stakeholderId)}: ${c.description} (due ${c.dueDate})`, actor: 'CampusVoice escalation monitor', visibility: g.confidential ? 'restricted' : 'public' }] }
                : x,
            )
            const ext = ['nsfas', 'dhet', 'accom-provider', 'ombud', 'support-services'].includes(c.stakeholderId)
            notifications = [
              { id: uid('n'), at: nowIso(), type: 'overdue', title: `Overdue commitment: ${g.reference}`, body: `${stakeholderName(c.stakeholderId)} — ${c.description} (due ${c.dueDate}). Oversight personnel notified; escalation available.`, audience: ['management', 'src', ...(g.confidential ? [] : (['student'] as RoleId[])), ...(ext ? (['stakeholder'] as RoleId[]) : [])], externalOrgIds: ext ? [c.stakeholderId as ExternalOrgId] : undefined, grievanceId: g.id, readBy: [] },
              ...notifications,
            ]
          })
      })
      return { ...state, grievances, notifications, collective: syncCollective(state, grievances), audit: audit(state, 'Ran escalation deadline check') }
    }
  }
}

interface StoreValue {
  state: AppState
  dispatch: React.Dispatch<Action>
  hydrated: boolean
}

const StoreContext = createContext<StoreValue | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seedState)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) dispatch({ type: 'HYDRATE', state: { ...seedState(), ...JSON.parse(raw) } })
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    // Confidential descriptions are never persisted to browser storage.
    const safe: AppState = {
      ...state,
      grievances: state.grievances.map((g) =>
        g.confidential ? { ...g, description: 'Restricted — specialist-handled confidential concern.' } : g,
      ),
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safe))
  }, [state, hydrated])

  const value = useMemo(() => ({ state, dispatch, hydrated }), [state, hydrated])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within AppStoreProvider')
  return ctx
}

export function useVisibleNotifications() {
  const { state } = useStore()
  const role = state.role
  return state.notifications.filter((n) => {
    if (!role || !n.audience.includes(role)) return false
    if (role === 'stakeholder' && n.externalOrgIds && !n.externalOrgIds.includes(state.externalOrg)) return false
    if (role === 'stakeholder' && !n.externalOrgIds) return false
    if (role === 'student' && n.grievanceId) {
      const g = state.grievances.find((x) => x.id === n.grievanceId)
      if (g && g.ownerStudentId !== DEMO_STUDENT_ID && !(g.collectiveId && state.participation[g.collectiveId])) return false
    }
    return true
  })
}

export function useStudentGrievances() {
  const { state } = useStore()
  return state.grievances.filter((g) => g.ownerStudentId === DEMO_STUDENT_ID)
}
