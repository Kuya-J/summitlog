import { useState, useEffect, useCallback } from 'react'
import { getLeaderboard } from '../lib/firestore'
import { formatAppError } from '../lib/constants'

export function useLeaderboard(mountainId = 'all', metric = 'totalKm', limitCount = 10) {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true)
      const entries = await getLeaderboard(mountainId, metric, limitCount)
      setLeaderboard(entries || [])
      setError(null)
    } catch (err) {
      setLeaderboard([])
      setError(formatAppError(err, 'Unable to load leaderboard.'))
    } finally {
      setLoading(false)
    }
  }, [mountainId, metric, limitCount])

  useEffect(() => {
    fetchLeaderboard()
    window.addEventListener('summitlog:data-updated', fetchLeaderboard)
    return () => window.removeEventListener('summitlog:data-updated', fetchLeaderboard)
  }, [fetchLeaderboard])

  return { leaderboard, loading, error, refetch: fetchLeaderboard }
}
