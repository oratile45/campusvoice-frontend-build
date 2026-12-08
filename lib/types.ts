export type RoleId = 'student' | 'src' | 'management' | 'sasria' | 'stakeholder' | 'admin'

export type ExternalOrgId = 'nsfas' | 'dhet' | 'accom-provider' | 'ombud' | 'support-services'

export type DataProvenance = 'synthetic' | 'verified-historical' | 'unverified' | 'planned'

export interface User {
  id: string
  name: string
  role: RoleId
  universityId: string
  organisationId?: string
  title?: string
}

export interface University {
  id: string
  name: string
  shortName: string
  province: string
  campuses: string[]
  enrolment?: number | null
}

export type GrievanceCategory =
  | 'funding'
  | 'debt-exclusion'
  | 'accommodation'
  | 'registration'
  | 'academic'
  | 'food-insecurity'
  | 'welfare'
  | 'mental-health'
  | 'accessibility'
  | 'discrimination'
  | 'safety'
  | 'gbv'
  | 'administrative'
  | 'other'

export type GrievanceStatus =
  | 'Submitted'
  | 'Acknowledged'
  | 'Under Review'
  | 'Assigned'
  | 'Awaiting Stakeholder Response'
  | 'Intervention Proposed'
  | 'Action in Progress'
  | 'Resolution Proposed'
  | 'Resolved'
  | 'Escalated'
  | 'Reopened'

export type Visibility = 'public' | 'student' | 'stakeholders' | 'restricted'

export type ReportingChannel =
  | 'CampusVoice app'
  | 'Student meeting'
  | 'Walk-in consultation'
  | 'Telephone call'
  | 'Physical complaint form'
  | 'Community engagement'

export interface Stakeholder {
  id: string
  name: string
  type: 'internal' | 'external' | 'student-body'
  externalOrgId?: ExternalOrgId
  description: string
}

export interface CaseAssignment {
  id: string
  stakeholderId: string
  role: 'responsible' | 'supporting'
  assignedAt: string
  responseDeadline: string
  acknowledged: boolean
}

export type CommitmentStatus = 'Promised' | 'Implemented' | 'Verified'

export interface Commitment {
  id: string
  grievanceId: string
  stakeholderId: string
  description: string
  dueDate: string
  status: CommitmentStatus
  evidence?: string
  createdAt: string
}

export type InterventionDecision = 'pending' | 'accepted' | 'modified' | 'rejected'

export interface Intervention {
  id: string
  title: string
  description: string
  basedOnCaseIds: string[]
  evidenceType: 'documented-action' | 'proposed-recommendation'
  decision: InterventionDecision
  justification?: string
  decidedBy?: string
  decidedAt?: string
  convertedToPlan?: boolean
}

export interface CaseTimeline {
  id: string
  at: string
  status?: GrievanceStatus
  title: string
  detail?: string
  actor: string
  visibility: Visibility
}

export interface CaseMessage {
  id: string
  at: string
  author: string
  authorRole: RoleId
  stakeholderId?: string
  body: string
}

export interface PriorityFactors {
  safety: number
  severity: number
  academicImpact: number
  deadlineProximity: number
  vulnerability: number
}

export interface PriorityOverride {
  level: PriorityLevel
  justification: string
  by: string
  at: string
}

export type PriorityLevel = 'Immediate' | 'High' | 'Medium' | 'Low'

export interface Grievance {
  id: string
  reference: string
  title: string
  description: string
  categories: GrievanceCategory[]
  universityId: string
  campus: string
  department: string
  submittedAt: string
  status: GrievanceStatus
  confidential: boolean
  ownerStudentId?: string
  channel: ReportingChannel
  consentRecorded: boolean
  collectiveId?: string
  affectedCount?: number
  priorityFactors: PriorityFactors
  priorityOverride?: PriorityOverride
  assignments: CaseAssignment[]
  commitments: Commitment[]
  timeline: CaseTimeline[]
  messages: CaseMessage[]
  interventions: Intervention[]
  attachments: { id: string; name: string; restricted: boolean }[]
  studentFeedback?: { resolved: boolean; comment?: string; at: string }
  provenance: DataProvenance
}

export interface CollectiveGrievance {
  id: string
  caseId: string
  title: string
  universityId: string
  campus: string
  category: GrievanceCategory
  summary: string
  firstReported: string
  affectedCount: number
  status: GrievanceStatus
  responsibleStakeholderId: string
  latestPublicUpdate: string
  provenance: DataProvenance
}

export interface Notification {
  id: string
  at: string
  type:
    | 'acknowledgement'
    | 'assignment'
    | 'status'
    | 'commitment'
    | 'deadline'
    | 'overdue'
    | 'meeting'
    | 'resolution'
    | 'escalation'
  title: string
  body: string
  audience: RoleId[]
  externalOrgIds?: ExternalOrgId[]
  grievanceId?: string
  readBy: RoleId[]
}

export interface HistoricalCase {
  id: string
  university: string
  year: number
  categories: GrievanceCategory[]
  summary: string
  documentedResponse: string
  reportedOutcome: string
  similarity: number
  sourceTitle: string
  sourceUrl: string
  verification: 'Verified' | 'Partially verified' | 'Pending verification'
  limitations: string
}

export interface FinancialLoss {
  id: string
  institution: string
  shortName: string
  province: string
  amount: number | null
  period: string
  costType: 'Property damage' | 'Security' | 'Repair' | 'Unknown'
  damageCategory: 'Buildings' | 'Vehicles' | 'Equipment' | 'Mixed / unspecified'
  verification: 'Reported (official statement)' | 'Unverified'
  sourceId: string
}

export interface SourceEvidence {
  id: string
  title: string
  publisher: string
  date: string
  url: string
  type: 'Government statement' | 'News article' | 'Academic research' | 'University statement' | 'Dataset'
  verification: 'Verified' | 'Partially verified' | 'Pending verification'
  notes?: string
}

export interface Meeting {
  id: string
  title: string
  date: string
  participants: string[]
  agenda: string[]
  notes?: string
  collectiveIds: string[]
}

export interface Memorandum {
  id: string
  title: string
  createdAt: string
  collectiveIds: string[]
  body: string
  status: 'Draft' | 'SRC reviewed' | 'Submitted'
}

export interface AuditEntry {
  id: string
  at: string
  actor: string
  role: RoleId
  action: string
  target?: string
}

export interface NotificationPreferences {
  inApp: boolean
  email: boolean
  sms: boolean
  ussd: boolean
  digest: 'instant' | 'daily' | 'weekly'
}
