import type { RoleId } from './types'

export interface NavItem {
  href: string
  label: string
  icon: string
}

export interface RoleConfig {
  id: RoleId
  label: string
  shortLabel: string
  description: string
  demoUser: string
  home: string
  nav: NavItem[]
  permissions: string[]
}

export const ROLES: Record<RoleId, RoleConfig> = {
  student: {
    id: 'student',
    label: 'Student',
    shortLabel: 'Student',
    description: 'Report concerns, join collective concerns and track progress.',
    demoUser: 'Lerato Dlamini',
    home: '/student/dashboard',
    nav: [
      { href: '/student/dashboard', label: 'Dashboard', icon: 'home' },
      { href: '/student/report', label: 'Report a Concern', icon: 'message' },
      { href: '/student/concerns', label: 'My Concerns', icon: 'folder' },
      { href: '/student/community', label: 'Community Concerns', icon: 'users' },
      { href: '/student/notifications', label: 'Notifications', icon: 'bell' },
      { href: '/student/support', label: 'Support & Rights', icon: 'lifebuoy' },
    ],
    permissions: ['Own concerns', 'Anonymised collective concerns', 'Authorised case updates'],
  },
  src: {
    id: 'src',
    label: 'Student Representative Council (SRC)',
    shortLabel: 'SRC',
    description: 'Consolidate collective concerns, assist reporting and engage management.',
    demoUser: 'Thabo Mokoena',
    home: '/src/dashboard',
    nav: [
      { href: '/src/dashboard', label: 'Dashboard', icon: 'home' },
      { href: '/src/grievances', label: 'Collective Concerns', icon: 'users' },
      { href: '/src/assisted-reporting', label: 'Assisted Reporting', icon: 'clipboard' },
      { href: '/src/memorandum', label: 'Memorandum Builder', icon: 'file' },
      { href: '/src/collaboration', label: 'Engagement Centre', icon: 'handshake' },
    ],
    permissions: ['Collective concerns', 'Non-confidential case progress', 'Engagement records'],
  },
  management: {
    id: 'management',
    label: 'University Management',
    shortLabel: 'Management',
    description: 'Institutional action centre for triage, accountability and resolution.',
    demoUser: 'Prof. N. Khumalo',
    home: '/management/dashboard',
    nav: [
      { href: '/management/dashboard', label: 'Action Centre', icon: 'home' },
      { href: '/management/grievances', label: 'Grievance Management', icon: 'table' },
      { href: '/management/interventions', label: 'Intervention Engine', icon: 'sparkles' },
      { href: '/management/analytics', label: 'Analytics', icon: 'chart' },
      { href: '/management/collaboration', label: 'Collaboration Centre', icon: 'handshake' },
    ],
    permissions: ['All institutional cases (confidential redacted)', 'Assignment & commitments', 'Priority override'],
  },
  sasria: {
    id: 'sasria',
    label: 'Sasria',
    shortLabel: 'Sasria',
    description: 'Aggregated financial impact and collaborative prevention. No personal data.',
    demoUser: 'Sasria Analyst',
    home: '/sasria/dashboard',
    nav: [
      { href: '/sasria/dashboard', label: 'Overview', icon: 'home' },
      { href: '/sasria/financial-impact', label: 'Historical Evidence', icon: 'chart' },
      { href: '/sasria/simulator', label: 'Impact Simulator', icon: 'calculator' },
    ],
    permissions: ['Aggregated, anonymised statistics only'],
  },
  stakeholder: {
    id: 'stakeholder',
    label: 'External Stakeholder',
    shortLabel: 'Stakeholder',
    description: 'NSFAS, DHET, accommodation providers, Ombud and support services.',
    demoUser: 'Liaison Officer',
    home: '/stakeholder/dashboard',
    nav: [
      { href: '/stakeholder/dashboard', label: 'Dashboard', icon: 'home' },
      { href: '/stakeholder/referrals', label: 'Referrals', icon: 'inbox' },
      { href: '/stakeholder/collaboration', label: 'Shared Cases', icon: 'handshake' },
    ],
    permissions: ['Only cases referred to your organisation'],
  },
  admin: {
    id: 'admin',
    label: 'System Administrator',
    shortLabel: 'Admin',
    description: 'Restricted research, dataset management and model evaluation environment.',
    demoUser: 'Research Administrator',
    home: '/admin/dashboard',
    nav: [
      { href: '/admin/dashboard', label: 'Research Overview', icon: 'home' },
      { href: '/admin/datasets', label: 'Datasets', icon: 'database' },
      { href: '/admin/research', label: 'Research Analytics', icon: 'chart' },
      { href: '/admin/model-evaluation', label: 'NLP & Evaluation', icon: 'cpu' },
    ],
    permissions: ['Research datasets', 'Audit history', 'System configuration'],
  },
}

export const ROLE_LIST = Object.values(ROLES)
