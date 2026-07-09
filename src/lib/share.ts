import type { Assessment } from './types'

// ---------------------------------------------------------------------------
// Sharing helpers.
//
// "Share with Colleagues" produces a link whose fragment (#a=...) encodes the
// assessment record. Evidence *metadata* travels in the link, but file blobs
// do not (they can be far too large for a URL) — a recipient sees which
// evidence was cited and can request the files separately, or the author can
// use "Export JSON" to send a full-fidelity file.
//
// Encoding: JSON -> UTF-8 -> base64url. Kept dependency-free.
// ---------------------------------------------------------------------------

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(padded)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/** Strip blob references from a shared copy — keep everything else. */
function shareable(assessment: Assessment): Assessment {
  return {
    ...assessment,
    results: Object.fromEntries(
      Object.entries(assessment.results).map(([k, v]) => [
        k,
        { ...v, evidence: v.evidence.map((e) => ({ ...e })) },
      ]),
    ),
  }
}

export function encodeAssessment(assessment: Assessment): string {
  return toBase64Url(JSON.stringify(shareable(assessment)))
}

export function decodeAssessment(encoded: string): Assessment | null {
  try {
    const parsed = JSON.parse(fromBase64Url(encoded))
    if (parsed && typeof parsed === 'object' && 'results' in parsed) {
      return parsed as Assessment
    }
    return null
  } catch {
    return null
  }
}

export function buildShareLink(assessment: Assessment): string {
  const base = `${window.location.origin}${window.location.pathname}`
  return `${base}#a=${encodeAssessment(assessment)}`
}

/** Read an incoming shared assessment from the URL fragment, if present. */
export function readSharedFromUrl(): Assessment | null {
  const hash = window.location.hash
  const match = hash.match(/[#&]a=([^&]+)/)
  if (!match) return null
  return decodeAssessment(match[1])
}

export function downloadJson(assessment: Assessment): void {
  const blob = new Blob([JSON.stringify(assessment, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const safe = (assessment.solutionName || 'assessment')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  a.href = url
  a.download = `chai-risk-${safe || 'assessment'}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
