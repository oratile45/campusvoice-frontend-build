import type {
  ExternalOrgId,
  GrievanceCategory,
  GrievanceStatus,
  Stakeholder,
  University,
} from './types'

export const UNIVERSITIES: University[] = [
  { id: 'spu', name: 'Sol Plaatje University', shortName: 'SPU', province: 'Northern Cape', campuses: ['Central Campus', 'North Campus'] },
  { id: 'nmu', name: 'Nelson Mandela University', shortName: 'NMU', province: 'Eastern Cape', campuses: ['South Campus', 'North Campus', 'Missionvale', 'George'] },
  { id: 'cput', name: 'Cape Peninsula University of Technology', shortName: 'CPUT', province: 'Western Cape', campuses: ['District Six', 'Bellville', 'Mowbray', 'Wellington'] },
  { id: 'uj', name: 'University of Johannesburg', shortName: 'UJ', province: 'Gauteng', campuses: ['Auckland Park Kingsway', 'Doornfontein', 'Soweto', 'Bunting Road'] },
  { id: 'ukzn', name: 'University of KwaZulu-Natal', shortName: 'UKZN', province: 'KwaZulu-Natal', campuses: ['Howard College', 'Westville', 'Pietermaritzburg', 'Edgewood', 'Medical School'] },
  { id: 'tut', name: 'Tshwane University of Technology', shortName: 'TUT', province: 'Gauteng', campuses: ['Pretoria', 'Soshanguve', 'Ga-Rankuwa', 'eMalahleni'] },
  { id: 'wsu', name: 'Walter Sisulu University', shortName: 'WSU', province: 'Eastern Cape', campuses: ['Mthatha', 'Buffalo City', 'Butterworth', 'Komani'] },
  { id: 'uwc', name: 'University of the Western Cape', shortName: 'UWC', province: 'Western Cape', campuses: ['Bellville Main Campus'] },
]

export const universityById = (id: string) => UNIVERSITIES.find((u) => u.id === id)

export const CATEGORIES: { id: GrievanceCategory; label: string; sensitive?: boolean }[] = [
  { id: 'funding', label: 'NSFAS and funding' },
  { id: 'debt-exclusion', label: 'Student debt and financial exclusion' },
  { id: 'accommodation', label: 'Accommodation' },
  { id: 'registration', label: 'Registration' },
  { id: 'academic', label: 'Academic concerns' },
  { id: 'food-insecurity', label: 'Food insecurity' },
  { id: 'welfare', label: 'Student welfare' },
  { id: 'mental-health', label: 'Mental health support', sensitive: true },
  { id: 'accessibility', label: 'Accessibility and disability support' },
  { id: 'discrimination', label: 'Discrimination', sensitive: true },
  { id: 'safety', label: 'Campus safety', sensitive: true },
  { id: 'gbv', label: 'Gender-based violence', sensitive: true },
  { id: 'administrative', label: 'Administrative challenges' },
  { id: 'other', label: 'Other concerns' },
]

export const categoryLabel = (id: GrievanceCategory) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? id

export const SENSITIVE_CATEGORIES: GrievanceCategory[] = CATEGORIES.filter((c) => c.sensitive).map(
  (c) => c.id,
)

export const STATUSES: GrievanceStatus[] = [
  'Submitted',
  'Acknowledged',
  'Under Review',
  'Assigned',
  'Awaiting Stakeholder Response',
  'Intervention Proposed',
  'Action in Progress',
  'Resolution Proposed',
  'Resolved',
  'Escalated',
  'Reopened',
]

export const STAKEHOLDERS: Stakeholder[] = [
  { id: 'fin-aid', name: 'University Financial Aid Office', type: 'internal', description: 'Institutional NSFAS liaison, bursaries and allowance disbursement.' },
  { id: 'residence', name: 'Residence & Accommodation Services', type: 'internal', description: 'On-campus residences and private accommodation accreditation.' },
  { id: 'registrar', name: 'Office of the Registrar', type: 'internal', description: 'Registration, academic records and admissions.' },
  { id: 'dean-students', name: 'Dean of Students', type: 'internal', description: 'Student affairs oversight and welfare coordination.' },
  { id: 'faculty', name: 'Faculty Office', type: 'internal', description: 'Academic programme and assessment concerns.' },
  { id: 'student-finance', name: 'Student Finance & Fees', type: 'internal', description: 'Student accounts, debt and fee arrangements.' },
  { id: 'src', name: 'Student Representative Council', type: 'student-body', description: 'Elected student representatives.' },
  { id: 'nsfas', name: 'NSFAS', type: 'external', externalOrgId: 'nsfas', description: 'National Student Financial Aid Scheme.' },
  { id: 'dhet', name: 'DHET', type: 'external', externalOrgId: 'dhet', description: 'Department of Higher Education and Training.' },
  { id: 'accom-provider', name: 'Accredited Accommodation Provider', type: 'external', externalOrgId: 'accom-provider', description: 'Accredited private student housing provider.' },
  { id: 'ombud', name: 'University Ombud', type: 'external', externalOrgId: 'ombud', description: 'Independent, impartial complaint resolution office.' },
  { id: 'support-services', name: 'Student Counselling & Support Services', type: 'external', externalOrgId: 'support-services', description: 'Counselling, GBV response and specialist welfare support.' },
]

export const stakeholderById = (id: string) => STAKEHOLDERS.find((s) => s.id === id)
export const stakeholderName = (id: string) => stakeholderById(id)?.name ?? id

export const EXTERNAL_ORGS: { id: ExternalOrgId; name: string; stakeholderId: string }[] = [
  { id: 'nsfas', name: 'NSFAS', stakeholderId: 'nsfas' },
  { id: 'dhet', name: 'DHET', stakeholderId: 'dhet' },
  { id: 'accom-provider', name: 'Accredited Accommodation Provider', stakeholderId: 'accom-provider' },
  { id: 'ombud', name: 'University Ombud', stakeholderId: 'ombud' },
  { id: 'support-services', name: 'Student Counselling & Support Services', stakeholderId: 'support-services' },
]

export const DEPARTMENTS = [
  'Financial Aid',
  'Residence Services',
  'Registrar',
  'Student Affairs',
  'Faculty Office',
  'Student Finance',
  'Campus Health',
]

export const DEMO_STUDENT_ID = 'stu-demo-001'
export const TODAY = '2026-12-08'
