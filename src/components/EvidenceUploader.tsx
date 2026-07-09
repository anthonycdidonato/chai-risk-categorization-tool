import { useRef, useState } from 'react'
import type { EvidenceMeta } from '../lib/types'
import { putFile, getFile, deleteFile } from '../lib/storage'
import { formatBytes } from './ui'
import { IconUpload, IconTrash, IconFile, IconDownload } from './icons'

const MAX_BYTES = 25 * 1024 * 1024 // 25 MB per file (kept in-browser)

export function EvidenceUploader({
  evidence,
  onChange,
}: {
  evidence: EvidenceMeta[]
  onChange: (next: EvidenceMeta[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')

  async function addFiles(files: FileList | File[]) {
    setError('')
    const additions: EvidenceMeta[] = []
    for (const file of Array.from(files)) {
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" is larger than 25 MB and was skipped.`)
        continue
      }
      const fileId = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
      try {
        await putFile(fileId, file)
        additions.push({
          fileId,
          name: file.name,
          type: file.type || 'file',
          size: file.size,
          addedAt: Date.now(),
        })
      } catch {
        setError(`Could not store "${file.name}".`)
      }
    }
    if (additions.length) onChange([...evidence, ...additions])
  }

  async function download(meta: EvidenceMeta) {
    const blob = await getFile(meta.fileId)
    if (!blob) {
      setError('This file is no longer available in this browser.')
      return
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = meta.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  async function remove(meta: EvidenceMeta) {
    await deleteFile(meta.fileId).catch(() => {})
    onChange(evidence.filter((e) => e.fileId !== meta.fileId))
  }

  return (
    <div>
      <div
        className={`evidence-zone ${drag ? 'drag' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        style={{ cursor: 'pointer' }}
      >
        <IconUpload size={22} className="co-icon" />
        <p>
          <strong>Drop evidence here</strong> or click to browse — PDFs, spreadsheets, surveys,
          reports, images.
        </p>
        <p style={{ fontSize: '0.74rem' }}>Stored only in your browser · up to 25&nbsp;MB each</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => e.target.files && addFiles(e.target.files)}
          accept=".pdf,.csv,.xlsx,.xls,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.gif,.svg,.json,image/*"
        />
      </div>

      {error && (
        <p style={{ color: 'var(--high)', fontSize: '0.82rem', marginTop: 8 }}>{error}</p>
      )}

      {evidence.length > 0 && (
        <ul className="evidence-list">
          {evidence.map((m) => (
            <li key={m.fileId} className="evidence-item">
              <IconFile size={16} className="co-icon" />
              <span className="fname">{m.name}</span>
              <span className="fmeta">{formatBytes(m.size)}</span>
              <span className="spacer" />
              <button className="icon-btn" title="Download" onClick={() => download(m)}>
                <IconDownload size={16} />
              </button>
              <button className="icon-btn" title="Remove" onClick={() => remove(m)}>
                <IconTrash size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
