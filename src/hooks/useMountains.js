import { useState, useEffect, useCallback } from 'react'
import { getMountains, getMountain } from '../lib/firestore'
import { formatAppError } from '../lib/constants'

export function useMountains() {
  const [mountains, setMountains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchMountains = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getMountains()
      setMountains(data || [])
      setError(null)
    } catch (err) {
      setMountains([])
      setError(formatAppError(err, 'Unable to load mountains right now.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMountains()
    window.addEventListener('summitlog:data-updated', fetchMountains)
    return () => window.removeEventListener('summitlog:data-updated', fetchMountains)
  }, [fetchMountains])

  return { mountains, loading, error, refetch: fetchMountains }
}

export function useMountain(mountainId) {
  const [mountain, setMountain] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchMountain = useCallback(async () => {
    if (!mountainId) return
    try {
      setLoading(true)
      const data = await getMountain(mountainId)
      setMountain(data || null)
      setError(data ? null : 'Mountain not found.')
    } catch (err) {
      setMountain(null)
      setError(formatAppError(err, 'Unable to load mountain details.'))
    } finally {
      setLoading(false)
    }
  }, [mountainId])

  useEffect(() => {
    fetchMountain()
    window.addEventListener('summitlog:data-updated', fetchMountain)
    return () => window.removeEventListener('summitlog:data-updated', fetchMountain)
  }, [fetchMountain])

  return { mountain, loading, error, refetch: fetchMountain }
}
