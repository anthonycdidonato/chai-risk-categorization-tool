import type { Assessment } from './types'

// ---------------------------------------------------------------------------
// Persistence layer. Everything stays on the user's device:
//   • Assessment records (text, ratings, notes)  -> localStorage
//   • Evidence file blobs (potentially large)     -> IndexedDB
// No data is ever sent to a server. This is intentional: a health system can
// reference PHI-adjacent evidence without it leaving the browser.
// ---------------------------------------------------------------------------

const LS_KEY = 'chai-rct:assessments:v1'

export function loadAssessments(): Assessment[] {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Assessment[]) : []
  } catch {
    return []
  }
}

export function saveAssessments(list: Assessment[]): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list))
  } catch (err) {
    console.error('Failed to save assessments', err)
  }
}

export function upsertAssessment(assessment: Assessment): Assessment[] {
  const list = loadAssessments()
  const idx = list.findIndex((a) => a.id === assessment.id)
  const next = { ...assessment, updatedAt: Date.now() }
  if (idx >= 0) list[idx] = next
  else list.unshift(next)
  saveAssessments(list)
  return list
}

export function deleteAssessment(id: string): Assessment[] {
  const list = loadAssessments().filter((a) => a.id !== id)
  saveAssessments(list)
  return list
}

// ------------------------------- IndexedDB ---------------------------------

const DB_NAME = 'chai-rct-files'
const STORE = 'files'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function putFile(fileId: string, blob: Blob): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(blob, fileId)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getFile(fileId: string): Promise<Blob | undefined> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const req = tx.objectStore(STORE).get(fileId)
    req.onsuccess = () => resolve(req.result as Blob | undefined)
    req.onerror = () => reject(req.error)
  })
}

export async function deleteFile(fileId: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(fileId)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}
