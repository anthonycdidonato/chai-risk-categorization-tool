import { RISK_PHASES, DOMAINS, TOTAL_MODIFIERS } from '../data/riskData'
import { IconArrowRight, IconInfo } from './icons'
import type { View } from './Header'

function HeroDots() {
  // Decorative pixel-grid echoing the CHAI cover art.
  const cells: React.ReactNode[] = []
  let i = 0
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 30; x++) {
      const seed = (x * 7 + y * 13) % 11
      if (seed < 4) {
        cells.push(
          <rect
            key={i++}
            x={x * 34 + 8}
            y={y * 34 + 6}
            width={20}
            height={20}
            rx={3}
            fill="#fff"
            opacity={0.05 + (seed % 3) * 0.04}
          />,
        )
      }
    }
  }
  return (
    <svg className="hero-dots" preserveAspectRatio="xMaxYMin slice" viewBox="0 0 1040 210" aria-hidden="true">
      {cells}
    </svg>
  )
}

export function Overview({ setView, onStart }: { setView: (v: View) => void; onStart: () => void }) {
  return (
    <>
      <section className="hero">
        <HeroDots />
        <div className="container">
          <div className="eyebrow">User Guide · Health AI Governance</div>
          <h1>Risk Categorization Tool</h1>
          <p>
            A tool for health systems of any size to evaluate the{' '}
            <strong>Life &amp; Patient Safety</strong> and <strong>Technology &amp; Data</strong>{' '}
            risks of a health AI solution — before it is deployed.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onStart}>
              Start an assessment <IconArrowRight size={16} />
            </button>
            <button className="btn btn-ghost-light" onClick={() => setView('library')}>
              Browse all {TOTAL_MODIFIERS} risk modifiers
            </button>
          </div>
        </div>
      </section>

      <div className="page">
        <div className="container">
          {/* Four-phase model */}
          <div className="eyebrow-dark">The CHAI Risk-Management Model</div>
          <h2 className="section-title">Four phases of managing risk in health AI</h2>
          <p className="section-lead">
            CHAI defines risk management for health AI solutions in four phases. This tool covers the
            first — <strong>Risk Categorization</strong> — which sets the level of rigor for everything
            that follows.
          </p>
          <div className="grid grid-4" style={{ marginBottom: 48 }}>
            {RISK_PHASES.map((p) => (
              <div key={p.n} className={`card card-pad phase ${p.current ? 'current' : ''}`}>
                <div className="num">{p.n}</div>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                  {p.current && <span className="badge-current">You are here</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Two domains */}
          <div className="eyebrow-dark">What this tool evaluates</div>
          <h2 className="section-title">Two primary risk domains</h2>
          <p className="section-lead">
            Each modifier is scored independently as Low, Medium, or High. The tool does not produce a
            single risk score — it highlights key dimensions of risk to guide further assessment,
            mitigation, and monitoring. If any modifier is <strong>High</strong>, a detailed risk
            assessment is strongly recommended.
          </p>
          <div className="grid grid-2" style={{ marginBottom: 48 }}>
            {DOMAINS.map((d) => (
              <div key={d.id} className="card card-pad">
                <span className="pill pill-domain">{d.name}</span>
                <p style={{ color: 'var(--ink-soft)', margin: '14px 0 16px' }}>{d.blurb}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {d.modifiers.map((m) => (
                    <span
                      key={m.id}
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--ink-soft)',
                        background: 'var(--line-soft)',
                        padding: '3px 9px',
                        borderRadius: 999,
                      }}
                    >
                      {m.title}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* How to use */}
          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <div>
              <div className="eyebrow-dark">How to use it</div>
              <h2 className="section-title">Six steps to a categorization</h2>
              <ol className="steps-list" style={{ marginTop: 20 }}>
                <li>
                  <span>
                    <strong>Align on the use case.</strong> Review the AI solution using CHAI's Applied
                    Model Card or equivalent documentation.
                  </span>
                </li>
                <li>
                  <span>
                    <strong>Review the risk modifiers.</strong> Read all modifiers end-to-end so you
                    understand how they relate before scoring.
                  </span>
                </li>
                <li>
                  <span>
                    <strong>Determine each risk level.</strong> Score each modifier and record the
                    rationale and supporting evidence.
                  </span>
                </li>
                <li>
                  <span>
                    <strong>Document the response.</strong> Assign an overall Low / Medium / High for
                    each modifier and re-check for inter-modifier dependencies.
                  </span>
                </li>
                <li>
                  <span>
                    <strong>Address the modifiers.</strong> Apply your organization's mitigation
                    controls; for any High rating, conduct a rigorous risk assessment.
                  </span>
                </li>
                <li>
                  <span>
                    <strong>Complete all modifiers.</strong> Ensure every modifier in both domains is
                    reviewed, categorized, and documented.
                  </span>
                </li>
              </ol>
            </div>
            <div>
              <div className="callout" style={{ marginBottom: 18 }}>
                <span className="co-icon">
                  <IconInfo size={22} />
                </span>
                <div>
                  <h4>What you need before starting</h4>
                  <p>
                    Details about the solution's intended use and workflow, primary users, and target
                    patient population — e.g. from CHAI's Applied Model Card sections "Uses and
                    Directions," "AI System Facts," and "Ongoing Maintenance."
                  </p>
                </div>
              </div>
              <div className="callout">
                <span className="co-icon">
                  <IconInfo size={22} />
                </span>
                <div>
                  <h4>Your data stays with you</h4>
                  <p>
                    Everything you enter — ratings, notes, and uploaded evidence — is stored only in
                    your browser on this device. Nothing is sent to a server. Use <em>Share</em> or{' '}
                    <em>Export</em> when you're ready to hand it to a colleague.
                  </p>
                </div>
              </div>
              <div style={{ marginTop: 20 }}>
                <button className="btn btn-teal" onClick={onStart}>
                  Start an assessment <IconArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
