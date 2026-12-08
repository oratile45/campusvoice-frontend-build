import { HISTORICAL_CASES } from '../research-data'
import { SENSITIVE_CATEGORIES, UNIVERSITIES, categoryLabel } from '../reference-data'
import type { GrievanceCategory, HistoricalCase } from '../types'

/**
 * Simulated NLP layer. Every function here is deterministic keyword matching
 * standing in for the planned FastAPI classification and retrieval services.
 */

const KEYWORDS: Record<GrievanceCategory, string[]> = {
  funding: ['nsfas', 'allowance', 'bursary', 'funding', 'funded', 'stipend', 'paid', 'payment'],
  'debt-exclusion': ['debt', 'owe', 'outstanding balance', 'excluded', 'exclusion', 'fee block', 'blocked', 'historical debt'],
  accommodation: ['accommodation', 'residence', 'res ', 'landlord', 'rent', 'evict', 'housing', 'room', 'homeless'],
  registration: ['register', 'registration', 'enrol', 'enroll', 'admission'],
  academic: ['exam', 'lecture', 'marks', 'results', 'assessment', 'module', 'supplementary', 'lecturer'],
  'food-insecurity': ['food', 'hungry', 'meal', 'eat', 'groceries'],
  welfare: ['afford', 'struggling', 'cannot cope', 'welfare', 'transport', 'stranded'],
  'mental-health': ['depressed', 'anxiety', 'stress', 'mental', 'suicid', 'overwhelmed', 'counsel'],
  accessibility: ['wheelchair', 'disability', 'disabled', 'accessible', 'lift', 'blind', 'deaf'],
  discrimination: ['discriminat', 'racis', 'xenophob', 'homophob', 'unfair treatment'],
  safety: ['unsafe', 'safety', 'attacked', 'robbed', 'mugged', 'security', 'threat', 'at night'],
  gbv: ['harass', 'assault', 'rape', 'abuse', 'gbv', 'gender-based', 'stalk'],
  administrative: ['admin', 'office', 'queue', 'email', 'no response', 'paperwork', 'documents'],
  other: [],
}

const PATHWAYS: Partial<Record<GrievanceCategory, string>> = {
  funding: 'Funding verification with Financial Aid and NSFAS',
  'debt-exclusion': 'Debt arrangement review with Student Finance',
  accommodation: 'Housing assistance through Residence Services',
  registration: 'Registration support from the Registrar',
  academic: 'Academic concern review by the Faculty Office',
  'food-insecurity': 'Food security support (campus food bank)',
  welfare: 'Welfare assessment by the Dean of Students',
  'mental-health': 'Confidential counselling referral',
  accessibility: 'Disability Unit accommodation request',
  discrimination: 'Confidential referral to Transformation Office',
  safety: 'Campus Protection Services and confidential support',
  gbv: 'Confidential specialist GBV support',
  administrative: 'Administrative escalation to the responsible office',
}

const STAKEHOLDER_MAP: Partial<Record<GrievanceCategory, string[]>> = {
  funding: ['fin-aid', 'nsfas'],
  'debt-exclusion': ['student-finance'],
  accommodation: ['residence', 'accom-provider'],
  registration: ['registrar'],
  academic: ['faculty'],
  'food-insecurity': ['dean-students'],
  welfare: ['dean-students'],
  'mental-health': ['support-services'],
  accessibility: ['dean-students', 'faculty'],
  discrimination: ['support-services'],
  safety: ['dean-students', 'support-services'],
  gbv: ['support-services'],
  administrative: ['dean-students'],
}

export interface ClassificationResult {
  primary: GrievanceCategory
  secondary: GrievanceCategory[]
  scores: { category: GrievanceCategory; confidence: number }[]
  supportNeeds: string[]
  stakeholderIds: string[]
  pathway: string
  sensitive: boolean
  entities: { type: 'Organisation' | 'Institution' | 'Amount' | 'Time'; value: string }[]
  followUpQuestions: string[]
}

export function classifyText(input: string): ClassificationResult {
  const text = ` ${input.toLowerCase()} `
  const scored = (Object.keys(KEYWORDS) as GrievanceCategory[])
    .map((category) => {
      const hits = KEYWORDS[category].filter((k) => text.includes(k)).length
      return { category, hits }
    })
    .filter((s) => s.hits > 0)
    .sort((a, b) => b.hits - a.hits)

  const scores = scored.length
    ? scored.map((s, i) => ({
        category: s.category,
        confidence: Math.max(0.42, Math.min(0.94, 0.62 + s.hits * 0.09 - i * 0.06)),
      }))
    : [{ category: 'other' as GrievanceCategory, confidence: 0.35 }]

  const primary = scores[0].category
  const secondary = scores.slice(1, 3).map((s) => s.category)
  const all = [primary, ...secondary]
  const sensitive = all.some((c) => SENSITIVE_CATEGORIES.includes(c))

  const supportNeeds: string[] = []
  if (all.includes('funding') && all.includes('accommodation')) supportNeeds.push('Student welfare')
  if (/afford|food|hungry|evict/.test(text) && !supportNeeds.includes('Student welfare'))
    supportNeeds.push('Student welfare')
  if (sensitive) supportNeeds.push('Confidential specialist support')

  const entities: ClassificationResult['entities'] = []
  if (text.includes('nsfas')) entities.push({ type: 'Organisation', value: 'NSFAS' })
  if (text.includes('dhet')) entities.push({ type: 'Organisation', value: 'DHET' })
  UNIVERSITIES.forEach((u) => {
    if (text.includes(u.shortName.toLowerCase()) || text.includes(u.name.toLowerCase()))
      entities.push({ type: 'Institution', value: u.name })
  })
  const amount = input.match(/R\s?\d[\d\s,.]*/i)
  if (amount) entities.push({ type: 'Amount', value: amount[0].trim() })
  const month = input.match(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i,
  )
  if (month) entities.push({ type: 'Time', value: month[0] })

  const stakeholderIds = Array.from(new Set(all.flatMap((c) => STAKEHOLDER_MAP[c] ?? ['dean-students'])))

  const pathway = all
    .map((c) => PATHWAYS[c])
    .filter(Boolean)
    .slice(0, 2)
    .join(' and ') || 'General support from the Dean of Students'

  const followUpQuestions: string[] = []
  if (all.includes('funding')) followUpQuestions.push('Which month or allowance type is outstanding?')
  if (all.includes('accommodation')) followUpQuestions.push('Are you currently at risk of losing your accommodation?')
  if (followUpQuestions.length === 0) followUpQuestions.push('When did this concern start?')

  return { primary, secondary, scores, supportNeeds, stakeholderIds, pathway, sensitive, entities, followUpQuestions }
}

export async function classifyGrievance(input: string): Promise<ClassificationResult> {
  await new Promise((r) => setTimeout(r, 900))
  return classifyText(input)
}

export function retrieveSimilarCases(categories: GrievanceCategory[]): HistoricalCase[] {
  return HISTORICAL_CASES.map((hc) => {
    const overlap = hc.categories.filter((c) => categories.includes(c)).length
    const union = new Set([...hc.categories, ...categories]).size || 1
    const similarity = Math.round((0.35 + (overlap / union) * 0.6) * 100) / 100
    return { ...hc, similarity: overlap === 0 ? 0.18 : similarity }
  })
    .sort((a, b) => b.similarity - a.similarity)
}

export const describeCategories = (cats: GrievanceCategory[]) => cats.map(categoryLabel).join(', ')
