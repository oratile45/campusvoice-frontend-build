import { TODAY } from '../reference-data'
import type { Grievance, PriorityLevel } from '../types'

export interface PriorityBreakdownItem {
  key: string
  label: string
  value: number
  max: number
  weight: number
  contribution: number
  note: string
}

const daysBetween = (from: string, to: string) =>
  Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000))

export function daysUnresolved(g: Grievance) {
  return daysBetween(g.submittedAt.slice(0, 10), TODAY)
}

/**
 * Explainable priority. Collective impact is deliberately capped at a low weight
 * so popularity alone cannot dominate, and a safety score of 3 forces Immediate.
 */
export function computePriority(g: Grievance) {
  const f = g.priorityFactors
  const unresolved = g.status === 'Resolved' ? 0 : Math.min(3, Math.floor(daysUnresolved(g) / 7))
  const affected = g.affectedCount ?? 0
  const collective = affected >= 200 ? 2 : affected >= 50 ? 1 : 0

  const items: PriorityBreakdownItem[] = [
    { key: 'safety', label: 'Immediate safety & welfare', value: f.safety, max: 3, weight: 3, contribution: 0, note: 'Highest weight. A score of 3 forces Immediate priority.' },
    { key: 'severity', label: 'Severity of concern', value: f.severity, max: 3, weight: 2, contribution: 0, note: 'Assessed impact on the student’s basic needs.' },
    { key: 'academic', label: 'Academic impact', value: f.academicImpact, max: 3, weight: 2, contribution: 0, note: 'Risk to registration, assessment or progression.' },
    { key: 'unresolved', label: 'Time unresolved', value: unresolved, max: 3, weight: 1.5, contribution: 0, note: '+1 per full week without resolution (max 3).' },
    { key: 'deadline', label: 'Approaching critical deadlines', value: f.deadlineProximity, max: 3, weight: 1.5, contribution: 0, note: 'Registration, exam or eviction dates.' },
    { key: 'vulnerability', label: 'Accessibility & vulnerability', value: f.vulnerability, max: 3, weight: 2, contribution: 0, note: 'Disability, dependants, or other vulnerability.' },
    { key: 'collective', label: 'Collective impact', value: collective, max: 2, weight: 1, contribution: 0, note: 'Capped low weight — popularity alone cannot set priority.' },
  ]
  items.forEach((i) => (i.contribution = i.value * i.weight))
  const maxScore = items.reduce((s, i) => s + i.max * i.weight, 0)
  const score = Math.round((items.reduce((s, i) => s + i.contribution, 0) / maxScore) * 100)

  let level: PriorityLevel = score >= 65 ? 'High' : score >= 40 ? 'Medium' : 'Low'
  if (f.safety >= 3 || score >= 80) level = 'Immediate'

  const finalLevel = g.priorityOverride?.level ?? level
  return { score, computedLevel: level, level: finalLevel, items, overridden: Boolean(g.priorityOverride) }
}
