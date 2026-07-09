import type { ResponseValue } from '../data/riskData'

/** Metadata about an uploaded evidence file. The blob itself lives in
 *  IndexedDB (keyed by `fileId`) so large files never bloat localStorage. */
export interface EvidenceMeta {
  fileId: string
  name: string
  type: string
  size: number
  addedAt: number
}

/** A single team member's rating tally for a modifier (optional multi-rater
 *  support): counts of how many raters chose each level. */
export interface TeamRatings {
  Low: number
  Medium: number
  High: number
}

/** The user's scoring of one risk modifier. */
export interface ModifierResult {
  teamRatings: TeamRatings
  rationale: string
  response: ResponseValue | ''
  notes: string
  evidence: EvidenceMeta[]
}

export interface Assessment {
  id: string
  solutionName: string
  useCase: string
  organization: string
  assessor: string
  createdAt: number
  updatedAt: number
  /** keyed by modifier id */
  results: Record<string, ModifierResult>
}

export function emptyModifierResult(): ModifierResult {
  return {
    teamRatings: { Low: 0, Medium: 0, High: 0 },
    rationale: '',
    response: '',
    notes: '',
    evidence: [],
  }
}

export function createAssessment(partial?: Partial<Assessment>): Assessment {
  const now = Date.now()
  return {
    id: `asmt_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    solutionName: '',
    useCase: '',
    organization: '',
    assessor: '',
    createdAt: now,
    updatedAt: now,
    results: {},
    ...partial,
  }
}
