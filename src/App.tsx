import { useEffect, useRef, useState } from 'react'
import { Header, type View } from './components/Header'
import { Overview } from './components/Overview'
import { ModifierLibrary } from './components/ModifierLibrary'
import { Assessment } from './components/Assessment'
import { Summary } from './components/Summary'
import { SavedAssessments } from './components/SavedAssessments'
import { Footer } from './components/Footer'
import { Toast } from './components/ui'
import type { Assessment as AssessmentT } from './lib/types'
import { createAssessment } from './lib/types'
import {
  loadAssessments,
  saveAssessments,
  upsertAssessment,
  deleteAssessment,
} from './lib/storage'
import { readSharedFromUrl } from './lib/share'

const DRAFT_KEY = 'chai-rct:draft:v1'

function loadDraft(): AssessmentT {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && 'results' in parsed) return parsed as AssessmentT
    }
  } catch {
    /* ignore */
  }
  return createAssessment()
}

export default function App() {
  const [view, setView] = useState<View>('overview')
  const [current, setCurrent] = useState<AssessmentT>(() => loadDraft())
  const [saved, setSaved] = useState<AssessmentT[]>(() => loadAssessments())
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const importedOnce = useRef(false)

  const toast = (m: string) => setToastMsg(m)

  // Handle an incoming shared assessment (#a=...) once on load.
  useEffect(() => {
    if (importedOnce.current) return
    importedOnce.current = true
    const shared = readSharedFromUrl()
    if (shared) {
      setCurrent(shared)
      setView('summary')
      toast('Opened a shared assessment')
      history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }, [])

  // Auto-persist the working draft to localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(current))
    } catch {
      /* ignore quota errors */
    }
  }, [current])

  const setView2 = (v: View) => {
    setView(v)
    window.scrollTo({ top: 0 })
  }

  const startAssessment = () => {
    setView2('assessment')
  }

  const saveForLater = () => {
    const withName = current.solutionName.trim()
      ? current
      : { ...current, solutionName: current.solutionName || 'Untitled AI solution' }
    const next = upsertAssessment(withName)
    setSaved(next)
    setCurrent(withName)
    toast('Saved to this browser')
  }

  const openSaved = (a: AssessmentT) => {
    setCurrent(a)
    setView2('assessment')
  }

  const importAssessment = (a: AssessmentT) => {
    // Give imported records a fresh id so they don't clobber an existing one.
    const copy = { ...a, id: createAssessment().id, updatedAt: Date.now() }
    const next = upsertAssessment(copy)
    setSaved(next)
    setCurrent(copy)
    toast('Imported assessment')
    setView2('assessment')
  }

  const removeSaved = (id: string) => {
    const next = deleteAssessment(id)
    setSaved(next)
    toast('Deleted')
  }

  const newAssessment = () => {
    const fresh = createAssessment()
    setCurrent(fresh)
    saveAssessments(saved) // no-op safety
    setView2('assessment')
  }

  return (
    <>
      <Header view={view} setView={setView2} />
      <main>
        {view === 'overview' && <Overview setView={setView2} onStart={startAssessment} />}
        {view === 'library' && <ModifierLibrary onStart={startAssessment} setView={setView2} />}
        {view === 'assessment' && (
          <Assessment
            assessment={current}
            onChange={setCurrent}
            onSave={saveForLater}
            onViewSummary={() => setView2('summary')}
          />
        )}
        {view === 'summary' && (
          <Summary
            assessment={current}
            onSave={saveForLater}
            onEdit={() => setView2('assessment')}
            toast={toast}
          />
        )}
        {view === 'saved' && (
          <SavedAssessments
            list={saved}
            onOpen={openSaved}
            onDelete={removeSaved}
            onNew={newAssessment}
            onImport={importAssessment}
          />
        )}
      </main>
      <Footer />
      {toastMsg && <Toast message={toastMsg} onDone={() => setToastMsg(null)} />}
    </>
  )
}
