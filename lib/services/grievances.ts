import { addDays, nowIso, uid } from '../format'
import { DEMO_STUDENT_ID, SENSITIVE_CATEGORIES, TODAY } from '../reference-data'
import type { Grievance, GrievanceCategory, PriorityFactors, ReportingChannel } from '../types'

/**
 * Mock service layer. In production these functions would call the FastAPI backend
 * (e.g. POST /api/grievances) and the reducer would be fed by server responses.
 */
export interface NewGrievanceInput {
  title: string
  description: string
  categories: GrievanceCategory[]
  universityId: string
  campus: string
  department: string
  stakeholderIds: string[]
  channel?: ReportingChannel
  consentRecorded?: boolean
  confidential?: boolean
  ownerStudentId?: string
  attachments?: string[]
  urgent?: boolean
}

export function nextReference(existing: Grievance[]) {
  const max = existing.reduce((m, g) => Math.max(m, Number(g.reference.split('-').at(-1)) || 0), 0)
  return `CV-2026-${String(max + 1).padStart(4, '0')}`
}

function initialFactors(cats: GrievanceCategory[], urgent?: boolean): PriorityFactors {
  const sensitive = cats.some((c) => SENSITIVE_CATEGORIES.includes(c))
  return {
    safety: urgent ? 3 : sensitive ? 2 : cats.includes('accommodation') ? 1 : 0,
    severity: cats.includes('funding') || cats.includes('food-insecurity') ? 2 : 1,
    academicImpact: cats.includes('registration') || cats.includes('academic') || cats.includes('debt-exclusion') ? 2 : 1,
    deadlineProximity: cats.includes('registration') ? 2 : 1,
    vulnerability: cats.includes('accessibility') ? 2 : 0,
  }
}

export function buildGrievance(input: NewGrievanceInput, existing: Grievance[]): Grievance {
  const id = uid('g')
  const confidential = input.confidential || input.categories.some((c) => SENSITIVE_CATEGORIES.includes(c))
  return {
    id,
    reference: nextReference(existing),
    title: input.title,
    description: input.description,
    categories: input.categories,
    universityId: input.universityId,
    campus: input.campus,
    department: input.department,
    submittedAt: nowIso(),
    status: 'Submitted',
    confidential,
    ownerStudentId: input.ownerStudentId ?? DEMO_STUDENT_ID,
    channel: input.channel ?? 'CampusVoice app',
    consentRecorded: input.consentRecorded ?? true,
    priorityFactors: initialFactors(input.categories, input.urgent),
    assignments: input.stakeholderIds.map((sid, i) => ({
      id: uid('a'),
      stakeholderId: sid,
      role: i === 0 ? 'responsible' : 'supporting',
      assignedAt: nowIso(),
      responseDeadline: addDays(TODAY, confidential ? 1 : 5),
      acknowledged: false,
    })),
    commitments: [],
    timeline: [
      {
        id: uid('t'),
        at: nowIso(),
        status: 'Submitted',
        title: input.channel && input.channel !== 'CampusVoice app' ? `Captured via ${input.channel.toLowerCase()}` : 'Concern submitted',
        detail: confidential ? 'Routed to specialist support through the confidential pathway.' : undefined,
        actor: input.channel && input.channel !== 'CampusVoice app' ? 'SRC (assisted reporting)' : 'Student',
        visibility: confidential ? 'restricted' : 'student',
      },
    ],
    messages: [],
    interventions: [],
    attachments: (input.attachments ?? []).map((name) => ({ id: uid('f'), name, restricted: true })),
    provenance: 'synthetic',
  }
}
