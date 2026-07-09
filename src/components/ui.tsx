import { useEffect } from 'react'
import type { ResponseValue, RiskLevel } from '../data/riskData'

type PillLevel = RiskLevel | ResponseValue

const pillClass: Record<string, string> = {
  Low: 'pill-Low',
  Medium: 'pill-Medium',
  High: 'pill-High',
  'N/A': 'pill-NA',
  'Need More Info': 'pill-Info',
}

export function LevelPill({ level }: { level: PillLevel }) {
  return (
    <span className={`pill ${pillClass[level] ?? 'pill-NA'}`}>
      <span className="dot" />
      {level}
    </span>
  )
}

/** Ephemeral bottom toast. */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2400)
    return () => clearTimeout(t)
  }, [message, onDone])
  return <div className="toast" role="status">{message}</div>
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
        </div>
        {children}
      </div>
    </div>
  )
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
