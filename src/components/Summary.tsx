import { useMemo, useState } from 'react'
import { DOMAINS, TOTAL_MODIFIERS, ACTIONS } from '../data/riskData'
import type { Assessment as AssessmentT } from '../lib/types'
import { LevelPill, Modal } from './ui'
import { buildShareLink, downloadJson } from '../lib/share'
import {
  IconSave,
  IconShare,
  IconDownload,
  IconCopy,
  IconCheck,
  IconWarning,
  IconArrowRight,
} from './icons'

export function Summary({
  assessment,
  onSave,
  onEdit,
  toast,
}: {
  assessment: AssessmentT
  onSave: () => void
  onEdit: () => void
  toast: (m: string) => void
}) {
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const stats = useMemo(() => {
    let low = 0,
      med = 0,
      high = 0,
      na = 0,
      info = 0,
      unscored = 0
    for (const d of DOMAINS) {
      for (const m of d.modifiers) {
        const r = assessment.results[m.id]?.response
        if (r === 'Low') low++
        else if (r === 'Medium') med++
        else if (r === 'High') high++
        else if (r === 'N/A') na++
        else if (r === 'Need More Info') info++
        else unscored++
      }
    }
    return { low, med, high, na, info, unscored }
  }, [assessment.results])

  const overall: 'High' | 'Medium' | 'Low' | 'none' = stats.high
    ? 'High'
    : stats.med
      ? 'Medium'
      : stats.low
        ? 'Low'
        : 'none'

  const bannerCopy: Record<string, { title: string; text: string }> = {
    High: {
      title: 'At least one modifier is High risk',
      text: 'CHAI strongly recommends a detailed risk assessment (hazard, harm, probability) for each High-rated modifier before deployment, and applying your organization’s high-risk mitigation controls.',
    },
    Medium: {
      title: 'Highest rating is Medium risk',
      text: 'Apply your organization’s medium-risk mitigation controls for the flagged modifiers, and re-evaluate as the solution and its context evolve.',
    },
    Low: {
      title: 'All scored modifiers are Low risk',
      text: 'Apply your organization’s low-risk mitigation controls. Continue to monitor the solution over time and re-categorize if its use, data, or integration changes.',
    },
    none: {
      title: 'No modifiers scored yet',
      text: 'Head back to the assessment and score the modifiers to see a risk summary and recommended actions here.',
    },
  }

  const shareLink = buildShareLink(assessment)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast('Copy failed — select the link and copy manually.')
    }
  }

  const tallies: { level: 'Low' | 'Medium' | 'High' | 'N/A' | 'Need More Info'; n: number; cls: string }[] = [
    { level: 'High', n: stats.high, cls: 'High' },
    { level: 'Medium', n: stats.med, cls: 'Medium' },
    { level: 'Low', n: stats.low, cls: 'Low' },
    { level: 'N/A', n: stats.na, cls: 'NA' },
    { level: 'Need More Info', n: stats.info, cls: 'Info' },
  ]

  const tallyStyle: Record<string, React.CSSProperties> = {
    High: { background: 'var(--high-bg)', borderColor: 'var(--high-border)', color: 'var(--high)' },
    Medium: { background: 'var(--medium-bg)', borderColor: 'var(--medium-border)', color: 'var(--medium)' },
    Low: { background: 'var(--low-bg)', borderColor: 'var(--low-border)', color: 'var(--low)' },
    NA: { background: 'var(--na-bg)', borderColor: '#d7dbdf', color: 'var(--na)' },
    Info: { background: 'var(--info-bg)', borderColor: '#bcd6f0', color: 'var(--info)' },
  }

  return (
    <div className="page">
      <div className="container">
        <div className="eyebrow-dark">Summary &amp; Results</div>
        <h1 className="section-title">
          {assessment.solutionName || 'Untitled AI solution'}
        </h1>
        <p className="section-lead">
          {assessment.organization && <>{assessment.organization} · </>}
          {stats.low + stats.med + stats.high + stats.na + stats.info} of {TOTAL_MODIFIERS} modifiers
          have a response.
        </p>

        {/* Actions toolbar */}
        <div className="toolbar">
          <button className="btn btn-teal" onClick={onSave}>
            <IconSave size={16} /> Save for later
          </button>
          <button className="btn btn-ghost" onClick={() => setShareOpen(true)}>
            <IconShare size={16} /> Share with colleagues
          </button>
          <button className="btn btn-ghost" onClick={() => downloadJson(assessment)}>
            <IconDownload size={16} /> Export JSON
          </button>
          <button className="btn btn-ghost" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
          <button className="btn btn-ghost" onClick={onEdit} style={{ marginLeft: 'auto' }}>
            Edit assessment <IconArrowRight size={15} />
          </button>
        </div>

        {/* Result banner */}
        <div className={`result-banner banner-${overall}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {overall === 'High' && <IconWarning size={22} />}
            <h2>{bannerCopy[overall].title}</h2>
          </div>
          <p>{bannerCopy[overall].text}</p>
          <div className="tally-row">
            {tallies.map((t) => (
              <div key={t.level} className="tally" style={tallyStyle[t.cls]}>
                <span className="n">{t.n}</span>
                <span className="l">{t.level}</span>
              </div>
            ))}
            {stats.unscored > 0 && (
              <div className="tally" style={tallyStyle.NA}>
                <span className="n">{stats.unscored}</span>
                <span className="l">Unscored</span>
              </div>
            )}
          </div>
        </div>

        {/* Use case recap */}
        {assessment.useCase && (
          <div className="card card-pad" style={{ marginBottom: 26 }}>
            <div className="eyebrow-dark" style={{ marginBottom: 4 }}>
              Use case
            </div>
            <p style={{ margin: 0, color: 'var(--ink-soft)' }}>{assessment.useCase}</p>
          </div>
        )}

        {/* Per-domain result tables */}
        {DOMAINS.map((d) => (
          <div key={d.id} className="card card-pad" style={{ marginBottom: 20 }}>
            <div className="domain-head" style={{ margin: '0 0 12px' }}>
              <span className="pill pill-domain">{d.name}</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="result-table">
                <thead>
                  <tr>
                    <th style={{ width: '34%' }}>Risk modifier</th>
                    <th>Response</th>
                    <th style={{ width: '32%' }}>Rationale</th>
                    <th>Evidence</th>
                    <th>Recommended action</th>
                  </tr>
                </thead>
                <tbody>
                  {d.modifiers.map((m) => {
                    const r = assessment.results[m.id]
                    const resp = r?.response
                    return (
                      <tr key={m.id}>
                        <td>
                          <div className="rt-mod">
                            {m.number} · {m.title}
                          </div>
                        </td>
                        <td>
                          {resp ? (
                            <LevelPill level={resp} />
                          ) : (
                            <span className="rt-sub">Not scored</span>
                          )}
                        </td>
                        <td>
                          <span className="rt-sub">{r?.rationale || '—'}</span>
                        </td>
                        <td>
                          <span className="rt-sub">
                            {r?.evidence?.length ? `${r.evidence.length} file(s)` : '—'}
                          </span>
                        </td>
                        <td>
                          <span className="rt-sub">{resp ? ACTIONS[resp] : '—'}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {shareOpen && (
        <Modal title="Share with colleagues" onClose={() => setShareOpen(false)}>
          <div className="modal-body">
            <p style={{ marginTop: 0, color: 'var(--ink-soft)', fontSize: '0.92rem' }}>
              This link encodes the full assessment — ratings, rationale, responses, and notes — so a
              colleague can open it in their own browser. Evidence <em>files</em> aren't included in
              the link (they can be large); use <strong>Export JSON</strong> to send those, or attach
              them in your message.
            </p>
            <label style={{ fontWeight: 600, fontSize: '0.86rem' }}>Shareable link</label>
            <div className="share-link-box">
              <input className="input" readOnly value={shareLink} onFocus={(e) => e.target.select()} />
              <button className="btn btn-teal btn-sm" onClick={copyLink}>
                {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" onClick={() => downloadJson(assessment)}>
              <IconDownload size={15} /> Export JSON instead
            </button>
            <button className="btn btn-teal" onClick={() => setShareOpen(false)}>
              Done
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
