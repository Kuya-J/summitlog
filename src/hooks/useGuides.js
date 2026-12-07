import { useState, useEffect, useCallback } from 'react'
import { getGuides, getAllGuides, getGuidesByMountain } from '../lib/firestore'
import { formatAppError } from '../lib/constants'

export function useGuides() {
  const [guides, setGuides] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchGuides = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getGuides()
      setGuides((data || []).slice(0, 6))
      setError(null)
    } catch (err) {
      setGuides([])
      setError(formatAppError(err, 'Unable to load tour guides.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGuides()
    window.addEventListener('summitlog:data-updated', fetchGuides)
    return () => window.removeEventListener('summitlog:data-updated', fetchGuides)
  }, [fetchGuides])

  return { guides, loading, error, refetch: fetchGuides }
}

export function useAllGuides() {
  const [guides, setGuides] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchGuides = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getAllGuides()
      setGuides(data || [])
      setError(null)
    } catch (err) {
      setGuides([])
      setError(formatAppError(err, 'Unable to load tour guides.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGuides()
    window.addEventListener('summitlog:data-updated', fetchGuides)
    return () => window.removeEventListener('summitlog:data-updated', fetchGuides)
  }, [fetchGuides])

  return { guides, loading, error, refetch: fetchGuides }
}

export function useGuidesByMountain(mountainId) {
  const [guides, setGuides] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchGuides = useCallback(async () => {
    if (!mountainId) return
    try {
      setLoading(true)
      const data = await getGuidesByMountain(mountainId)
      setGuides(data || [])
      setError(null)
    } catch (err) {
      setGuides([])
      setError(formatAppError(err, 'Unable to load mountain guides.'))
    } finally {
      setLoading(false)
    }
  }, [mountainId])

  useEffect(() => {
    fetchGuides()
    window.addEventListener('summitlog:data-updated', fetchGuides)
    return () => window.removeEventListener('summitlog:data-updated', fetchGuides)
  }, [fetchGuides])

  return { guides, loading, error, refetch: fetchGuides }
}
