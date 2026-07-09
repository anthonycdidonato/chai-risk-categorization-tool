import { useMemo, useState } from 'react'
import { DOMAINS, TOTAL_MODIFIERS } from '../data/riskData'
import type { RiskLevel } from '../data/riskData'
import { LevelPill } from './ui'
import { IconArrowRight } from './icons'
import type { View } from './Header'

const LEVELS: RiskLevel[] = ['Low', 'Medium', 'High']

export function ModifierLibrary({ onStart }: { onStart: () => void; setView: (v: View) => void }) {
  const [query, setQuery] = useState('')

  const domains = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return DOMAINS
    return DOMAINS.map((d) => ({
      ...d,
      modifiers: d.modifiers.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          LEVELS.some((l) => m.definitions[l].toLowerCase().includes(q)),
      ),
    })).filter((d) => d.modifiers.length > 0)
  }, [query])

  const shown = domains.reduce((n, d) => n + d.modifiers.length, 0)

  return (
    <div className="page">
      <div className="container">
        <div className="eyebrow-dark">Reference</div>
        <h1 className="section-title">All Risk Modifiers</h1>
        <p className="section-lead">
          A complete snapshot of every risk modifier across both domains, with the Low, Medium, and
          High definitions. Read through all {TOTAL_MODIFIERS} modifiers end-to-end before you score
          them individually — CHAI recommends this so you understand how they relate to one another.
        </p>

        <div
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            flexWrap: 'wrap',
            marginBottom: 8,
          }}
        >
          <input
            className="input"
            style={{ maxWidth: 360 }}
            placeholder="Search modifiers, definitions…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search risk modifiers"
          />
          <button className="btn btn-teal btn-sm" onClick={onStart}>
            Start scoring <IconArrowRight size={15} />
          </button>
          {query && (
            <span style={{ color: 'var(--ink-faint)', fontSize: '0.86rem' }}>
              {shown} of {TOTAL_MODIFIERS} match
            </span>
          )}
        </div>

        {domains.map((d) => (
          <section key={d.id}>
            <div className="domain-head">
              <span className="pill pill-domain">{d.name}</span>
              <span className="count">{d.modifiers.length} modifiers</span>
            </div>
            <p className="domain-blurb">{d.blurb}</p>

            {d.modifiers.map((m) => (
              <article key={m.id} className="card mod-lib-card">
                <div className="mod-lib-top">
                  <span className="mod-num">{m.number}</span>
                  <div>
                    <h3>{m.title}</h3>
                    <p className="mod-desc">{m.description}</p>
                  </div>
                </div>
                <div className="mod-defs">
                  {LEVELS.map((lvl) => (
                    <div key={lvl} className={`mod-def mod-def-${lvl}`}>
                      <div className="lvl-label">
                        <LevelPill level={lvl} />
                      </div>
                      <p>{m.definitions[lvl]}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </section>
        ))}

        {shown === 0 && (
          <div className="empty">
            <h3>No modifiers match "{query}"</h3>
            <p>Try a different search term.</p>
          </div>
        )}
      </div>
    </div>
  )
}
