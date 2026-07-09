import { useRef } from 'react'
import { DOMAINS, TOTAL_MODIFIERS } from '../data/riskData'
import type { Assessment as AssessmentT } from '../lib/types'
import { formatDate } from './ui'
import { IconTrash, IconArrowRight, IconPlus, IconUpload } from './icons'

const SEG_COLOR: Record<string, string> = {
  Low: 'var(--low)',
  Medium: 'var(--medium)',
  High: 'var(--high)',
  'N/A': 'var(--na)',
  'Need More Info': 'var(--info)',
}

function MiniBar({ a }: { a: AssessmentT }) {
  const segs: string[] = []
  for (const d of DOMAINS)
    for (const m of d.modifiers) {
      const r = a.results[m.id]?.response
      segs.push(r ? SEG_COLOR[r] : 'var(--line)')
    }
  return (
    <div className="saved-mini" title="Response per modifier">
      {segs.map((c, i) => (
        <span key={i} className="seg" style={{ background: c, width: 6 }} />
      ))}
    </div>
  )
}

export function SavedAssessments({
  list,
  onOpen,
  onDelete,
  onNew,
  onImport,
}: {
  list: AssessmentT[]
  onOpen: (a: AssessmentT) => void
  onDelete: (id: string) => void
  onNew: () => void
  onImport: (a: AssessmentT) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)

  function handleImport(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (parsed && typeof parsed === 'object' && 'results' in parsed) {
          onImport(parsed as AssessmentT)
        } else {
          alert('That file is not a valid assessment export.')
        }
      } catch {
        alert('Could not read that file.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="page">
      <div className="container page-narrow">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow-dark">Saved on this device</div>
            <h1 className="section-title">My assessments</h1>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}>
              <IconUpload size={15} /> Import JSON
            </button>
            <button className="btn btn-teal btn-sm" onClick={onNew}>
              <IconPlus size={15} /> New assessment
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => e.target.files?.[0] && handleImport(e.target.files[0])}
            />
          </div>
        </div>
        <p className="section-lead">
          Assessments you save are kept in this browser. Open one to continue where you left off, or
          import a JSON file a colleague shared with you.
        </p>

        {list.length === 0 ? (
          <div className="card empty">
            <h3>No saved assessments yet</h3>
            <p>Start a new assessment and click “Save for later,” or import a shared JSON file.</p>
            <button className="btn btn-teal" style={{ marginTop: 12 }} onClick={onNew}>
              <IconPlus size={16} /> New assessment
            </button>
          </div>
        ) : (
          <div className="card">
            {list.map((a) => {
              const scored = Object.values(a.results).filter((r) => r.response).length
              const hasHigh = Object.values(a.results).some((r) => r.response === 'High')
              return (
                <div key={a.id} className="saved-item">
                  <div className="si-main">
                    <h4>{a.solutionName || 'Untitled AI solution'}</h4>
                    <div className="si-meta">
                      {a.organization ? `${a.organization} · ` : ''}
                      Updated {formatDate(a.updatedAt)} · {scored}/{TOTAL_MODIFIERS} scored
                      {hasHigh && (
                        <span className="pill pill-High" style={{ marginLeft: 8 }}>
                          <span className="dot" /> High risk flagged
                        </span>
                      )}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <MiniBar a={a} />
                    </div>
                  </div>
                  <button
                    className="icon-btn"
                    title="Delete"
                    onClick={() => {
                      if (confirm(`Delete "${a.solutionName || 'Untitled'}"? This cannot be undone.`))
                        onDelete(a.id)
                    }}
                  >
                    <IconTrash size={18} />
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => onOpen(a)}>
                    Open <IconArrowRight size={15} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
