import { useState } from 'react'
import type { RiskModifier, RiskLevel, ResponseValue } from '../data/riskData'
import { RESPONSE_OPTIONS } from '../data/riskData'
import type { ModifierResult } from '../lib/types'
import { LevelPill } from './ui'
import { EvidenceUploader } from './EvidenceUploader'

const LEVELS: RiskLevel[] = ['Low', 'Medium', 'High']

export function ScoreCard({
  modifier,
  result,
  onChange,
  cardRef,
}: {
  modifier: RiskModifier
  result: ModifierResult
  onChange: (patch: Partial<ModifierResult>) => void
  cardRef?: (el: HTMLDivElement | null) => void
}) {
  const [showTeam, setShowTeam] = useState(
    result.teamRatings.Low + result.teamRatings.Medium + result.teamRatings.High > 0,
  )

  const chosen = result.response

  return (
    <article className="card score-card" ref={cardRef} id={`mod-${modifier.id}`}>
      <div className="score-head">
        <span className="mod-num">{modifier.number}</span>
        <div>
          <h3>{modifier.title}</h3>
          <p className="mod-desc">{modifier.description}</p>
        </div>
        <div className="resp-chip">
          {chosen ? <LevelPill level={chosen} /> : (
            <span style={{ fontSize: '0.78rem', color: 'var(--ink-faint)', fontWeight: 600 }}>
              Not scored
            </span>
          )}
        </div>
      </div>

      {/* Definition cards double as the Low / Medium / High selector */}
      <div className="level-choices" role="radiogroup" aria-label={`${modifier.title} risk level`}>
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            role="radio"
            aria-checked={chosen === lvl}
            className={`level-choice ${chosen === lvl ? `sel-${lvl}` : ''}`}
            onClick={() => onChange({ response: chosen === lvl ? '' : lvl })}
          >
            <LevelPill level={lvl} />
            <p className="lc-def">{modifier.definitions[lvl]}</p>
          </button>
        ))}
      </div>

      <div className="score-body">
        <div className="resp-row">
          <div className="resp-field field" style={{ margin: 0 }}>
            <label htmlFor={`resp-${modifier.id}`}>
              Response <span className="hint">— final categorization</span>
            </label>
            <select
              id={`resp-${modifier.id}`}
              className="select"
              value={result.response}
              onChange={(e) => onChange({ response: e.target.value as ResponseValue | '' })}
            >
              <option value="">— Select —</option>
              {RESPONSE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowTeam((s) => !s)}
            aria-expanded={showTeam}
          >
            {showTeam ? 'Hide' : 'Add'} team ratings
          </button>
        </div>

        {showTeam && (
          <div className="field" style={{ margin: 0 }}>
            <label>
              Team ratings <span className="hint">— how many raters chose each level</span>
            </label>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {LEVELS.map((lvl) => (
                <label
                  key={lvl}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}
                >
                  <LevelPill level={lvl} />
                  <input
                    type="number"
                    min={0}
                    className="input"
                    style={{ width: 74 }}
                    value={result.teamRatings[lvl] || 0}
                    onChange={(e) =>
                      onChange({
                        teamRatings: {
                          ...result.teamRatings,
                          [lvl]: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="field" style={{ margin: 0 }}>
          <label htmlFor={`rat-${modifier.id}`}>
            Rationale / Evidence <span className="hint">— why this level? cite supporting evidence</span>
          </label>
          <textarea
            id={`rat-${modifier.id}`}
            className="textarea"
            placeholder="Detailed rationale, artifacts, and supporting evidence, as able…"
            value={result.rationale}
            onChange={(e) => onChange({ rationale: e.target.value })}
          />
        </div>

        <div className="field" style={{ margin: 0 }}>
          <label>Evidence documents</label>
          <EvidenceUploader
            evidence={result.evidence}
            onChange={(evidence) => onChange({ evidence })}
          />
        </div>

        <div className="field" style={{ margin: 0 }}>
          <label htmlFor={`notes-${modifier.id}`}>
            Notes &amp; comments <span className="hint">— optional</span>
          </label>
          <textarea
            id={`notes-${modifier.id}`}
            className="textarea"
            style={{ minHeight: 54 }}
            placeholder="Additional notes and comments…"
            value={result.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
          />
        </div>
      </div>
    </article>
  )
}
