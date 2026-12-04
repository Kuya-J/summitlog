import { useState, useEffect, useCallback } from 'react'
import { getRecentCommunityClimbs } from '../lib/firestore'

export function useRecentClimbs(limitCount = 6) {
  const [climbs, setClimbs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchClimbs = useCallback(async () => {
    try {
      setLoading(true)
      const realClimbs = await getRecentCommunityClimbs(limitCount)
      setClimbs(realClimbs || [])
    } catch {
      setClimbs([])
    } finally {
      setLoading(false)
    }
  }, [limitCount])

  useEffect(() => {
    fetchClimbs()
    window.addEventListener('summitlog:data-updated', fetchClimbs)
    return () => window.removeEventListener('summitlog:data-updated', fetchClimbs)
  }, [fetchClimbs])

  return { climbs, loading, refetch: fetchClimbs }
}
