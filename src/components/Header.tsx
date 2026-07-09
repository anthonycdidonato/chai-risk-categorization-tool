import { ChaiMark, IconBook, IconClipboard, IconInfo, IconChart, IconSave } from './icons'

export type View = 'overview' | 'library' | 'assessment' | 'summary' | 'saved'

const NAV: { key: View; label: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: 'Overview', icon: <IconInfo size={16} /> },
  { key: 'library', label: 'All Risk Modifiers', icon: <IconBook size={16} /> },
  { key: 'assessment', label: 'Assessment', icon: <IconClipboard size={16} /> },
  { key: 'summary', label: 'Summary', icon: <IconChart size={16} /> },
  { key: 'saved', label: 'Saved', icon: <IconSave size={16} /> },
]

export function Header({ view, setView }: { view: View; setView: (v: View) => void }) {
  return (
    <header className="site-header">
      <div className="container">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault()
            setView('overview')
          }}
        >
          <ChaiMark size={32} />
          <span className="brand-text">
            <span className="title">Risk Categorization Tool</span>
            <span className="sub">Coalition for Health AI</span>
          </span>
        </a>
        <nav className="main-nav" aria-label="Primary">
          {NAV.map((n) => (
            <button
              key={n.key}
              className={view === n.key ? 'active' : ''}
              onClick={() => setView(n.key)}
              aria-current={view === n.key ? 'page' : undefined}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}
