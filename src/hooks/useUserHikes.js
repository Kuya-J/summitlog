import { useState, useEffect, useCallback } from 'react'
import { getUserHikes } from '../lib/firestore'
import { formatAppError } from '../lib/constants'

export function useUserHikes(uid, { approvedOnly = false } = {}) {
  const [hikes, setHikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchHikes = useCallback(async () => {
    if (!uid) {
      setHikes([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      const data = await getUserHikes(uid, { approvedOnly })
      setHikes(data || [])
      setError(null)
    } catch (err) {
      setError(formatAppError(err, 'Unable to load climb history.'))
    } finally {
      setLoading(false)
    }
  }, [uid, approvedOnly])

  useEffect(() => {
    fetchHikes()
    window.addEventListener('summitlog:data-updated', fetchHikes)
    return () => window.removeEventListener('summitlog:data-updated', fetchHikes)
  }, [fetchHikes])

  return { hikes, loading, error, refetch: fetchHikes }
}
