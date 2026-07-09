import { useMemo, useState } from 'react'
import { DOMAINS, TOTAL_MODIFIERS } from '../data/riskData'
import type { Assessment as AssessmentT, ModifierResult } from '../lib/types'
import { emptyModifierResult } from '../lib/types'
import { ScoreCard } from './ScoreCard'
import { IconArrowRight, IconArrowLeft, IconSave, IconCheck } from './icons'

export function Assessment({
  assessment,
  onChange,
  onSave,
  onViewSummary,
}: {
  assessment: AssessmentT
  onChange: (next: AssessmentT) => void
  onSave: () => void
  onViewSummary: () => void
}) {
  const [activeDomain, setActiveDomain] = useState(0)

  const patchMeta = (patch: Partial<AssessmentT>) => onChange({ ...assessment, ...patch })

  const updateResult = (modId: string, patch: Partial<ModifierResult>) => {
    const prev = assessment.results[modId] ?? emptyModifierResult()
    onChange({
      ...assessment,
      results: { ...assessment.results, [modId]: { ...prev, ...patch } },
    })
  }

  const scoredCount = useMemo(
    () => Object.values(assessment.results).filter((r) => r.response).length,
    [assessment.results],
  )

  const domain = DOMAINS[activeDomain]
  const isLast = activeDomain === DOMAINS.length - 1

  return (
    <div className="page">
      <div className="container">
        <div className="eyebrow-dark">Assessment</div>
        <h1 className="section-title">Categorize a health AI solution</h1>
        <p className="section-lead">
          Score each modifier as Low, Medium, or High by selecting a definition. Add rationale,
          attach evidence, and set a final response. Your progress saves to this browser
          automatically — use <strong>Save</strong> to name it, or the Summary tab to share.
        </p>

        {/* Solution metadata */}
        <div className="card card-pad" style={{ marginBottom: 26 }}>
          <div className="grid grid-2">
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="sol-name">AI solution name</label>
              <input
                id="sol-name"
                className="input"
                placeholder="e.g. AI-assisted Patient Scheduling"
                value={assessment.solutionName}
                onChange={(e) => patchMeta({ solutionName: e.target.value })}
              />
            </div>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="sol-org">
                Organization <span className="hint">— optional</span>
              </label>
              <input
                id="sol-org"
                className="input"
                placeholder="e.g. Community Health System"
                value={assessment.organization}
                onChange={(e) => patchMeta({ organization: e.target.value })}
              />
            </div>
          </div>
          <div className="field" style={{ margin: '18px 0 0' }}>
            <label htmlFor="sol-use">
              Use case <span className="hint">— what the solution does, who it serves, how it's used</span>
            </label>
            <textarea
              id="sol-use"
              className="textarea"
              placeholder="Describe the intended use, primary users, target patient population, and workflow…"
              value={assessment.useCase}
              onChange={(e) => patchMeta({ useCase: e.target.value })}
            />
          </div>
          <div className="field" style={{ margin: '18px 0 0' }}>
            <label htmlFor="sol-assessor">
              Assessor / team <span className="hint">— optional</span>
            </label>
            <input
              id="sol-assessor"
              className="input"
              placeholder="Names or roles of those completing this review"
              value={assessment.assessor}
              onChange={(e) => patchMeta({ assessor: e.target.value })}
            />
          </div>
        </div>

        {/* Progress */}
        <div className="progress-wrap">
          <div className="progress-bar">
            <span style={{ width: `${(scoredCount / TOTAL_MODIFIERS) * 100}%` }} />
          </div>
          <span className="progress-num">
            {scoredCount} / {TOTAL_MODIFIERS} scored
          </span>
        </div>

        {/* Domain tabs */}
        <div className="domain-tabs" role="tablist" aria-label="Risk domains">
          {DOMAINS.map((d, i) => {
            const done = d.modifiers.filter((m) => assessment.results[m.id]?.response).length
            return (
              <button
                key={d.id}
                role="tab"
                aria-selected={i === activeDomain}
                className={i === activeDomain ? 'active' : ''}
                onClick={() => setActiveDomain(i)}
              >
                {d.name} ({done}/{d.modifiers.length})
              </button>
            )
          })}
        </div>

        {/* Scoring cards */}
        {domain.modifiers.map((m) => (
          <ScoreCard
            key={m.id}
            modifier={m}
            result={assessment.results[m.id] ?? emptyModifierResult()}
            onChange={(patch) => updateResult(m.id, patch)}
          />
        ))}

        {/* Nav */}
        <div className="assess-nav">
          <button
            className="btn btn-ghost"
            disabled={activeDomain === 0}
            onClick={() => {
              setActiveDomain((d) => Math.max(0, d - 1))
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <IconArrowLeft size={16} /> Previous domain
          </button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost" onClick={onSave}>
              <IconSave size={16} /> Save
            </button>
            {isLast ? (
              <button className="btn btn-teal" onClick={onViewSummary}>
                View summary <IconCheck size={16} />
              </button>
            ) : (
              <button
                className="btn btn-teal"
                onClick={() => {
                  setActiveDomain((d) => Math.min(DOMAINS.length - 1, d + 1))
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                Next domain <IconArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
