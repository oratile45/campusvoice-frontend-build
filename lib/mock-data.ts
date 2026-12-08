import { DEMO_STUDENT_ID } from './reference-data'
import type {
  AuditEntry,
  CollectiveGrievance,
  Grievance,
  Meeting,
  Memorandum,
  Notification,
} from './types'

type Seed = Partial<Grievance> &
  Pick<Grievance, 'id' | 'reference' | 'title' | 'description' | 'categories' | 'universityId' | 'campus' | 'department' | 'submittedAt' | 'status'>

const base = (g: Seed): Grievance => ({
  confidential: false,
  channel: 'CampusVoice app',
  consentRecorded: true,
  priorityFactors: { safety: 0, severity: 1, academicImpact: 1, deadlineProximity: 0, vulnerability: 0 },
  assignments: [],
  commitments: [],
  timeline: [
    {
      id: `${g.id}-t0`,
      at: g.submittedAt,
      status: 'Submitted',
      title: 'Concern submitted',
      actor: g.channel && g.channel !== 'CampusVoice app' ? 'SRC (assisted reporting)' : 'Student',
      visibility: 'student',
    },
  ],
  messages: [],
  interventions: [],
  attachments: [],
  provenance: 'synthetic',
  ...g,
})

export const SEED_GRIEVANCES: Grievance[] = [
  base({
    id: 'g-001',
    reference: 'CV-2026-0412',
    title: 'NSFAS allowance unpaid — unable to pay accommodation',
    description:
      'My NSFAS accommodation and living allowance for November has not been paid. My landlord has issued a notice and I cannot afford food this week.',
    categories: ['funding', 'accommodation', 'welfare'],
    universityId: 'spu',
    campus: 'Central Campus',
    department: 'Financial Aid',
    submittedAt: '2026-11-18T09:12:00',
    status: 'Action in Progress',
    ownerStudentId: DEMO_STUDENT_ID,
    collectiveId: 'cg-001',
    priorityFactors: { safety: 1, severity: 3, academicImpact: 2, deadlineProximity: 2, vulnerability: 2 },
    assignments: [
      { id: 'a-001', stakeholderId: 'fin-aid', role: 'responsible', assignedAt: '2026-11-19T10:00:00', responseDeadline: '2026-11-25', acknowledged: true },
      { id: 'a-002', stakeholderId: 'nsfas', role: 'supporting', assignedAt: '2026-11-20T14:00:00', responseDeadline: '2026-11-27', acknowledged: true },
      { id: 'a-003', stakeholderId: 'residence', role: 'supporting', assignedAt: '2026-11-20T14:05:00', responseDeadline: '2026-11-26', acknowledged: true },
      { id: 'a-004', stakeholderId: 'accom-provider', role: 'supporting', assignedAt: '2026-11-21T09:00:00', responseDeadline: '2026-11-28', acknowledged: false },
    ],
    commitments: [
      { id: 'c-001', grievanceId: 'g-001', stakeholderId: 'fin-aid', description: 'Reconcile institutional funding list against the NSFAS portal for all affected Central Campus students.', dueDate: '2026-11-28', status: 'Implemented', evidence: 'Reconciliation report (restricted)', createdAt: '2026-11-20' },
      { id: 'c-002', grievanceId: 'g-001', stakeholderId: 'nsfas', description: 'Release outstanding November allowances for verified students.', dueDate: '2026-12-05', status: 'Promised', createdAt: '2026-11-22' },
      { id: 'c-003', grievanceId: 'g-001', stakeholderId: 'accom-provider', description: 'Suspend eviction notices for students with pending NSFAS verification until 15 December.', dueDate: '2026-12-01', status: 'Promised', createdAt: '2026-11-22' },
    ],
    timeline: [
      { id: 'g-001-t0', at: '2026-11-18T09:12:00', status: 'Submitted', title: 'Concern submitted', actor: 'Student', visibility: 'student' },
      { id: 'g-001-t1', at: '2026-11-18T15:40:00', status: 'Acknowledged', title: 'Acknowledged by Financial Aid', detail: 'Your concern has been received and linked to a collective funding concern on Central Campus.', actor: 'University Financial Aid Office', visibility: 'student' },
      { id: 'g-001-t2', at: '2026-11-20T14:00:00', status: 'Assigned', title: 'Supporting stakeholders added', detail: 'NSFAS and Residence Services were added to the shared case workspace.', actor: 'Dean of Students', visibility: 'public' },
      { id: 'g-001-t3', at: '2026-11-22T11:00:00', status: 'Action in Progress', title: 'Joint action plan agreed', detail: 'Funding list reconciliation, allowance release and temporary eviction protection.', actor: 'Dean of Students', visibility: 'public' },
      { id: 'g-001-t4', at: '2026-11-28T16:20:00', title: 'Reconciliation completed', detail: 'Financial Aid has completed the funding list reconciliation. NSFAS release is pending.', actor: 'University Financial Aid Office', visibility: 'public' },
    ],
    messages: [
      { id: 'm-001', at: '2026-11-20T15:00:00', author: 'T. Mokoena', authorRole: 'src', stakeholderId: 'src', body: 'We have 214 students on Central Campus indicating the same issue. Many have received eviction notices.' },
      { id: 'm-002', at: '2026-11-21T09:30:00', author: 'Financial Aid Office', authorRole: 'management', stakeholderId: 'fin-aid', body: 'We have identified a mismatch between the portal and our funding list for 168 students. Reconciliation is underway.' },
      { id: 'm-003', at: '2026-11-22T10:15:00', author: 'NSFAS Institutional Liaison', authorRole: 'stakeholder', stakeholderId: 'nsfas', body: 'Once the reconciled list is received we can process release within five working days.' },
    ],
    interventions: [],
  }),
  base({
    id: 'g-002',
    reference: 'CV-2026-0398',
    title: 'Registration blocked due to historical debt',
    description:
      'I cannot register for 2027 because of an outstanding balance from 2025, even though I now qualify for NSFAS. I need to know whether a debt arrangement is possible.',
    categories: ['debt-exclusion', 'registration'],
    universityId: 'spu',
    campus: 'Central Campus',
    department: 'Student Finance',
    submittedAt: '2026-11-10T11:00:00',
    status: 'Awaiting Stakeholder Response',
    ownerStudentId: DEMO_STUDENT_ID,
    priorityFactors: { safety: 0, severity: 2, academicImpact: 3, deadlineProximity: 3, vulnerability: 1 },
    assignments: [
      { id: 'a-010', stakeholderId: 'student-finance', role: 'responsible', assignedAt: '2026-11-11T09:00:00', responseDeadline: '2026-11-24', acknowledged: true },
    ],
    commitments: [
      { id: 'c-010', grievanceId: 'g-002', stakeholderId: 'student-finance', description: 'Confirm eligibility for the historical debt relief arrangement.', dueDate: '2026-11-24', status: 'Promised', createdAt: '2026-11-11' },
    ],
    timeline: [
      { id: 'g-002-t0', at: '2026-11-10T11:00:00', status: 'Submitted', title: 'Concern submitted', actor: 'Student', visibility: 'student' },
      { id: 'g-002-t1', at: '2026-11-11T09:00:00', status: 'Assigned', title: 'Assigned to Student Finance & Fees', actor: 'Dean of Students', visibility: 'student' },
      { id: 'g-002-t2', at: '2026-11-12T10:00:00', status: 'Awaiting Stakeholder Response', title: 'Awaiting eligibility confirmation', actor: 'Student Finance & Fees', visibility: 'student' },
    ],
  }),
  base({
    id: 'g-003',
    reference: 'CV-2026-0350',
    title: 'Laptop allowance delayed',
    description: 'My NSFAS learning materials allowance was not paid in the first semester.',
    categories: ['funding'],
    universityId: 'spu',
    campus: 'North Campus',
    department: 'Financial Aid',
    submittedAt: '2026-08-02T08:30:00',
    status: 'Resolved',
    ownerStudentId: DEMO_STUDENT_ID,
    assignments: [
      { id: 'a-020', stakeholderId: 'fin-aid', role: 'responsible', assignedAt: '2026-08-03T09:00:00', responseDeadline: '2026-08-10', acknowledged: true },
    ],
    commitments: [
      { id: 'c-020', grievanceId: 'g-003', stakeholderId: 'fin-aid', description: 'Process learning materials allowance.', dueDate: '2026-08-15', status: 'Verified', evidence: 'Payment confirmation reference', createdAt: '2026-08-03' },
    ],
    timeline: [
      { id: 'g-003-t0', at: '2026-08-02T08:30:00', status: 'Submitted', title: 'Concern submitted', actor: 'Student', visibility: 'student' },
      { id: 'g-003-t1', at: '2026-08-03T09:00:00', status: 'Acknowledged', title: 'Acknowledged', actor: 'University Financial Aid Office', visibility: 'student' },
      { id: 'g-003-t2', at: '2026-08-14T12:00:00', status: 'Resolution Proposed', title: 'Allowance paid', detail: 'Payment processed on 14 August.', actor: 'University Financial Aid Office', visibility: 'student' },
      { id: 'g-003-t3', at: '2026-08-16T10:00:00', status: 'Resolved', title: 'Student confirmed resolution', actor: 'Student', visibility: 'student' },
    ],
    studentFeedback: { resolved: true, comment: 'Received, thank you.', at: '2026-08-16T10:00:00' },
  }),
  base({
    id: 'g-004',
    reference: 'CV-2026-0431',
    title: 'Residence shortage for returning students',
    description: 'Returning senior students have not received residence placement confirmation for 2027 and are being told to find private accommodation.',
    categories: ['accommodation'],
    universityId: 'cput',
    campus: 'Bellville',
    department: 'Residence Services',
    submittedAt: '2026-11-25T13:00:00',
    status: 'Under Review',
    collectiveId: 'cg-002',
    channel: 'Student meeting',
    priorityFactors: { safety: 0, severity: 2, academicImpact: 2, deadlineProximity: 2, vulnerability: 1 },
    assignments: [
      { id: 'a-030', stakeholderId: 'residence', role: 'responsible', assignedAt: '2026-11-26T09:00:00', responseDeadline: '2026-12-03', acknowledged: false },
    ],
    timeline: [
      { id: 'g-004-t0', at: '2026-11-25T13:00:00', status: 'Submitted', title: 'Collective concern captured at student meeting', actor: 'SRC (assisted reporting)', visibility: 'public' },
      { id: 'g-004-t1', at: '2026-11-26T09:00:00', status: 'Under Review', title: 'Under review by Residence Services', actor: 'Dean of Students', visibility: 'public' },
    ],
  }),
  base({
    id: 'g-005',
    reference: 'CV-2026-0440',
    title: 'Exam venue inaccessible for wheelchair users',
    description: 'The allocated examination venue has no working lift. Students using wheelchairs cannot reach the second floor.',
    categories: ['accessibility', 'academic'],
    universityId: 'nmu',
    campus: 'South Campus',
    department: 'Faculty Office',
    submittedAt: '2026-12-02T08:00:00',
    status: 'Submitted',
    priorityFactors: { safety: 1, severity: 3, academicImpact: 3, deadlineProximity: 3, vulnerability: 3 },
    affectedCount: 4,
  }),
  base({
    id: 'g-006',
    reference: 'CV-2026-0445',
    title: 'Confidential welfare concern',
    description: 'Restricted — specialist-handled confidential concern.',
    categories: ['gbv', 'safety'],
    universityId: 'spu',
    campus: 'Central Campus',
    department: 'Campus Health',
    submittedAt: '2026-12-04T19:30:00',
    status: 'Assigned',
    confidential: true,
    priorityFactors: { safety: 3, severity: 3, academicImpact: 1, deadlineProximity: 1, vulnerability: 3 },
    assignments: [
      { id: 'a-050', stakeholderId: 'support-services', role: 'responsible', assignedAt: '2026-12-04T20:00:00', responseDeadline: '2026-12-05', acknowledged: true },
    ],
    timeline: [
      { id: 'g-006-t0', at: '2026-12-04T19:30:00', status: 'Submitted', title: 'Confidential concern received', actor: 'Student', visibility: 'restricted' },
      { id: 'g-006-t1', at: '2026-12-04T20:00:00', status: 'Assigned', title: 'Referred to specialist support', actor: 'Student Counselling & Support Services', visibility: 'restricted' },
    ],
  }),
  base({
    id: 'g-007',
    reference: 'CV-2026-0402',
    title: 'Food insecurity at North Campus residences',
    description: 'Students report skipping meals because allowances are delayed and the campus food bank closes early.',
    categories: ['food-insecurity', 'welfare'],
    universityId: 'spu',
    campus: 'North Campus',
    department: 'Student Affairs',
    submittedAt: '2026-11-14T10:00:00',
    status: 'Intervention Proposed',
    collectiveId: 'cg-003',
    channel: 'Walk-in consultation',
    priorityFactors: { safety: 1, severity: 3, academicImpact: 2, deadlineProximity: 1, vulnerability: 2 },
    assignments: [
      { id: 'a-070', stakeholderId: 'dean-students', role: 'responsible', assignedAt: '2026-11-15T09:00:00', responseDeadline: '2026-11-22', acknowledged: true },
    ],
    commitments: [
      { id: 'c-070', grievanceId: 'g-007', stakeholderId: 'dean-students', description: 'Extend food bank opening hours to 19:00 on weekdays.', dueDate: '2026-11-30', status: 'Promised', createdAt: '2026-11-18' },
    ],
    timeline: [
      { id: 'g-007-t0', at: '2026-11-14T10:00:00', status: 'Submitted', title: 'Captured at walk-in consultation', actor: 'SRC (assisted reporting)', visibility: 'public' },
      { id: 'g-007-t1', at: '2026-11-18T12:00:00', status: 'Intervention Proposed', title: 'Extended food bank hours proposed', actor: 'Dean of Students', visibility: 'public' },
    ],
  }),
  base({
    id: 'g-008',
    reference: 'CV-2026-0380',
    title: 'Results withheld due to administrative error',
    description: 'Several students have results withheld because of an incorrectly applied fee hold.',
    categories: ['administrative', 'academic'],
    universityId: 'uj',
    campus: 'Soweto',
    department: 'Registrar',
    submittedAt: '2026-10-29T09:00:00',
    status: 'Escalated',
    collectiveId: 'cg-004',
    priorityFactors: { safety: 0, severity: 2, academicImpact: 3, deadlineProximity: 2, vulnerability: 0 },
    assignments: [
      { id: 'a-080', stakeholderId: 'registrar', role: 'responsible', assignedAt: '2026-10-30T09:00:00', responseDeadline: '2026-11-06', acknowledged: true },
      { id: 'a-081', stakeholderId: 'ombud', role: 'supporting', assignedAt: '2026-11-20T09:00:00', responseDeadline: '2026-12-04', acknowledged: true },
    ],
    commitments: [
      { id: 'c-080', grievanceId: 'g-008', stakeholderId: 'registrar', description: 'Remove incorrectly applied fee holds and release results.', dueDate: '2026-11-13', status: 'Promised', createdAt: '2026-10-31' },
    ],
    timeline: [
      { id: 'g-008-t0', at: '2026-10-29T09:00:00', status: 'Submitted', title: 'Concern submitted', actor: 'Student', visibility: 'public' },
      { id: 'g-008-t1', at: '2026-10-30T09:00:00', status: 'Assigned', title: 'Assigned to the Registrar', actor: 'Dean of Students', visibility: 'public' },
      { id: 'g-008-t2', at: '2026-11-20T09:00:00', status: 'Escalated', title: 'Escalated to University Ombud', detail: 'Commitment deadline of 13 November was missed.', actor: 'Dean of Students', visibility: 'public' },
    ],
  }),
  base({
    id: 'g-009',
    reference: 'CV-2026-0420',
    title: 'Shuttle service suspended between campuses',
    description: 'The inter-campus shuttle has been suspended, so students walk long distances at night.',
    categories: ['safety', 'administrative'],
    universityId: 'nmu',
    campus: 'Missionvale',
    department: 'Student Affairs',
    submittedAt: '2026-11-21T17:00:00',
    status: 'Acknowledged',
    collectiveId: 'cg-005',
    priorityFactors: { safety: 2, severity: 2, academicImpact: 1, deadlineProximity: 1, vulnerability: 1 },
    assignments: [
      { id: 'a-090', stakeholderId: 'dean-students', role: 'responsible', assignedAt: '2026-11-22T09:00:00', responseDeadline: '2026-11-29', acknowledged: true },
    ],
    timeline: [
      { id: 'g-009-t0', at: '2026-11-21T17:00:00', status: 'Submitted', title: 'Concern submitted', actor: 'Student', visibility: 'public' },
      { id: 'g-009-t1', at: '2026-11-22T09:00:00', status: 'Acknowledged', title: 'Acknowledged by Dean of Students', actor: 'Dean of Students', visibility: 'public' },
    ],
  }),
  base({
    id: 'g-010',
    reference: 'CV-2026-0360',
    title: 'Emergency accommodation after residence flooding',
    description: 'Burst pipes flooded a residence block; students need temporary placement.',
    categories: ['accommodation', 'welfare'],
    universityId: 'tut',
    campus: 'Soshanguve',
    department: 'Residence Services',
    submittedAt: '2026-09-12T07:00:00',
    status: 'Resolved',
    priorityFactors: { safety: 2, severity: 3, academicImpact: 2, deadlineProximity: 1, vulnerability: 2 },
    assignments: [
      { id: 'a-100', stakeholderId: 'residence', role: 'responsible', assignedAt: '2026-09-12T08:00:00', responseDeadline: '2026-09-13', acknowledged: true },
    ],
    commitments: [
      { id: 'c-100', grievanceId: 'g-010', stakeholderId: 'residence', description: 'Place affected students in temporary accommodation within 48 hours.', dueDate: '2026-09-14', status: 'Verified', evidence: 'Placement register', createdAt: '2026-09-12' },
    ],
    timeline: [
      { id: 'g-010-t0', at: '2026-09-12T07:00:00', status: 'Submitted', title: 'Concern submitted', actor: 'Student', visibility: 'public' },
      { id: 'g-010-t1', at: '2026-09-13T18:00:00', status: 'Resolved', title: 'All affected students placed', actor: 'Residence & Accommodation Services', visibility: 'public' },
    ],
  }),
]

export const SEED_COLLECTIVE: CollectiveGrievance[] = [
  { id: 'cg-001', caseId: 'g-001', title: 'Outstanding NSFAS allowances affecting rent', universityId: 'spu', campus: 'Central Campus', category: 'funding', summary: 'Students report that November accommodation and living allowances have not been paid, leading to eviction notices from private providers.', firstReported: '2026-11-17', affectedCount: 214, status: 'Action in Progress', responsibleStakeholderId: 'fin-aid', latestPublicUpdate: 'Funding list reconciliation completed on 28 November. NSFAS release pending.', provenance: 'synthetic' },
  { id: 'cg-002', caseId: 'g-004', title: 'No residence placement for returning seniors', universityId: 'cput', campus: 'Bellville', category: 'accommodation', summary: 'Returning senior students have not received 2027 residence placement confirmation.', firstReported: '2026-11-25', affectedCount: 96, status: 'Under Review', responsibleStakeholderId: 'residence', latestPublicUpdate: 'Residence Services is reviewing placement capacity for 2027.', provenance: 'synthetic' },
  { id: 'cg-003', caseId: 'g-007', title: 'Food bank hours do not meet student need', universityId: 'spu', campus: 'North Campus', category: 'food-insecurity', summary: 'Students report skipping meals; the campus food bank closes before many students finish classes.', firstReported: '2026-11-14', affectedCount: 58, status: 'Intervention Proposed', responsibleStakeholderId: 'dean-students', latestPublicUpdate: 'Extended weekday hours (to 19:00) have been proposed.', provenance: 'synthetic' },
  { id: 'cg-004', caseId: 'g-008', title: 'Results withheld by incorrect fee holds', universityId: 'uj', campus: 'Soweto', category: 'administrative', summary: 'Results withheld for students whose fee holds appear to have been applied in error.', firstReported: '2026-10-29', affectedCount: 41, status: 'Escalated', responsibleStakeholderId: 'registrar', latestPublicUpdate: 'Escalated to the University Ombud after a missed commitment deadline.', provenance: 'synthetic' },
  { id: 'cg-005', caseId: 'g-009', title: 'Inter-campus shuttle suspended', universityId: 'nmu', campus: 'Missionvale', category: 'safety', summary: 'Suspension of the shuttle means students walk between campuses after dark.', firstReported: '2026-11-21', affectedCount: 133, status: 'Acknowledged', responsibleStakeholderId: 'dean-students', latestPublicUpdate: 'Dean of Students has acknowledged and is engaging the transport contractor.', provenance: 'synthetic' },
]

export const SEED_NOTIFICATIONS: Notification[] = [
  { id: 'n-001', at: '2026-11-28T16:20:00', type: 'status', title: 'Update on CV-2026-0412', body: 'Financial Aid has completed funding list reconciliation. NSFAS release is pending.', audience: ['student', 'src'], grievanceId: 'g-001', readBy: [] },
  { id: 'n-002', at: '2026-12-02T08:00:00', type: 'overdue', title: 'Commitment overdue', body: 'Accommodation provider commitment to suspend eviction notices (due 1 December) has not been confirmed.', audience: ['management', 'src', 'stakeholder'], externalOrgIds: ['accom-provider'], grievanceId: 'g-001', readBy: [] },
  { id: 'n-003', at: '2026-11-24T12:00:00', type: 'deadline', title: 'Response deadline reached', body: 'Student Finance response on CV-2026-0398 was due on 24 November.', audience: ['student', 'management'], grievanceId: 'g-002', readBy: [] },
  { id: 'n-004', at: '2026-12-01T09:00:00', type: 'meeting', title: 'SRC–Management engagement scheduled', body: 'Engagement on funding and accommodation, 10 December 2026, 10:00, Senate Room.', audience: ['src', 'management'], readBy: [] },
  { id: 'n-005', at: '2026-11-22T10:00:00', type: 'assignment', title: 'New referral: CV-2026-0412', body: 'You have been added as a supporting stakeholder on a collective funding case.', audience: ['stakeholder'], externalOrgIds: ['nsfas'], grievanceId: 'g-001', readBy: [] },
  { id: 'n-006', at: '2026-11-20T09:00:00', type: 'escalation', title: 'Case escalated to Ombud', body: 'CV-2026-0380 has been escalated after a missed commitment deadline.', audience: ['management', 'src', 'stakeholder'], externalOrgIds: ['ombud'], grievanceId: 'g-008', readBy: [] },
  { id: 'n-007', at: '2026-12-04T20:00:00', type: 'assignment', title: 'Confidential referral received', body: 'A confidential case has been referred to your team. Respond within 24 hours.', audience: ['stakeholder'], externalOrgIds: ['support-services'], grievanceId: 'g-006', readBy: [] },
]

export const SEED_MEETINGS: Meeting[] = [
  { id: 'mt-001', title: 'SRC–Management engagement: funding & accommodation', date: '2026-12-10T10:00', participants: ['SRC Executive', 'Dean of Students', 'Financial Aid', 'Residence Services'], agenda: ['NSFAS allowance release timeline', 'Eviction protection for unverified students', 'Food bank hours'], collectiveIds: ['cg-001', 'cg-003'] },
  { id: 'mt-002', title: 'Fee hold review with Registrar', date: '2026-11-15T14:00', participants: ['SRC Academic Officer', 'Registrar'], agenda: ['Incorrect fee holds', 'Release of results'], notes: 'Registrar committed to remove holds by 13 November. Not yet completed.', collectiveIds: ['cg-004'] },
]

export const SEED_MEMORANDA: Memorandum[] = []

export const SEED_AUDIT: AuditEntry[] = [
  { id: 'au-001', at: '2026-12-04T20:00:00', actor: 'Support Services case officer', role: 'stakeholder', action: 'Viewed restricted case', target: 'CV-2026-0445' },
  { id: 'au-002', at: '2026-11-28T16:20:00', actor: 'Financial Aid Office', role: 'management', action: 'Updated commitment to Implemented', target: 'CV-2026-0412' },
  { id: 'au-003', at: '2026-11-20T09:00:00', actor: 'Dean of Students', role: 'management', action: 'Escalated case to Ombud', target: 'CV-2026-0380' },
]
