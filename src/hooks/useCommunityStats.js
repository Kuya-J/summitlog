import { useState, useEffect, useCallback } from 'react'
import { getCommunityStats, getCommunityHikers } from '../lib/firestore'

const DEFAULT_STATS = {
  mountainsCount: 0,
  totalKm: 0,
  totalMasl: 0,
  hikersCount: 0,
  totalMembersCount: 0,
  guidesCount: 0,
  approvedClimbsCount: 0,
}

export function useCommunityStats() {
  const [stats, setStats] = useState(DEFAULT_STATS)
  const [loading, setLoading] = useState(true)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getCommunityStats()
      setStats(data || DEFAULT_STATS)
    } catch {
      setStats(DEFAULT_STATS)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
    window.addEventListener('summitlog:data-updated', fetchStats)
    return () => window.removeEventListener('summitlog:data-updated', fetchStats)
  }, [fetchStats])

  return { stats, loading, refetch: fetchStats }
}

export function useCommunityHikers(limitCount = 8) {
  const [hikers, setHikers] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchHikers = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getCommunityHikers(limitCount)
      setHikers(data || [])
    } catch {
      setHikers([])
    } finally {
      setLoading(false)
    }
  }, [limitCount])

  useEffect(() => {
    fetchHikers()
    window.addEventListener('summitlog:data-updated', fetchHikers)
    return () => window.removeEventListener('summitlog:data-updated', fetchHikers)
  }, [fetchHikers])

  return { hikers, loading, refetch: fetchHikers }
}
