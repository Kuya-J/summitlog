export const DIFFICULTY_STYLES = {
  easy: 'bg-emerald-500/90 text-white',
  moderate: 'bg-amber-500/90 text-white',
  hard: 'bg-orange-600/90 text-white',
  extreme: 'bg-rose-500/90 text-white',
}

export const DURATION_OPTIONS = [
  'Dayhike',
  '2D1N',
  '3D2N',
  '4D3N',
  '5D4N',
]

export function durationLabelToHours(label) {
  const map = {
    Dayhike: 8,
    '2D1N': 24,
    '3D2N': 48,
    '4D3N': 72,
    '5D4N': 96,
  }
  return map[label] || Number(label) || 8
}

export function formatMountainDuration(mountain) {
  const hrs = Number(mountain?.avgDurationHours)
  if (hrs > 0) return `${hrs} hrs`
  if (mountain?.durationLabel) return mountain.durationLabel
  return '—'
}

/**
 * Normalize mountain trail routes so both legacy string trails ("Ambangeg Trail")
 * and structured trail objects ({ name: "Ambangeg Trail", distanceKm: 12 }) work seamlessly.
 */
export function normalizeTrails(trails, fallbackKm = 0) {
  if (!Array.isArray(trails)) return []
  const fallback = Number(fallbackKm) || 0
  return trails
    .map((item) => {
      if (typeof item === 'string') {
        const name = item.trim()
        return name ? { name, distanceKm: fallback } : null
      }
      if (item && typeof item === 'object') {
        const name = String(item.name || '').trim()
        const distanceKm = Number(item.distanceKm) || fallback
        return name ? { name, distanceKm } : null
      }
      return null
    })
    .filter(Boolean)
}

/**
 * Strictly validate user-supplied external URLs so only http(s) links are rendered,
 * preventing javascript:, data:, or vbscript: XSS payloads.
 */
export function safeExternalUrl(raw, { allowBareDomain = false } = {}) {
  const trimmed = String(raw || '').trim()
  if (!trimmed) return ''

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
  const candidate = hasScheme ? trimmed : allowBareDomain ? `https://${trimmed}` : ''
  if (!candidate) return ''

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return ''
    return parsed.href
  } catch {
    return ''
  }
}

/**
 * Convert internal SDK/network errors into safe, user-friendly messages without
 * exposing internal collection names, rules, or stack details.
 */
export function formatAppError(err, fallback = 'Something went wrong. Please try again.') {
  const code = String(err?.code || '')
  if (code === 'permission-denied') {
    return 'You do not have permission to perform this action.'
  }
  if (code === 'unauthenticated') {
    return 'Please sign in to continue.'
  }
  if (code === 'unavailable' || code === 'network-request-failed') {
    return 'Network error. Please check your connection and try again.'
  }
  if (code === 'not-found') {
    return 'The requested item could not be found.'
  }
  return fallback
}
