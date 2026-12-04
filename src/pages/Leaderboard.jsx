import { useState, useMemo, useRef, useEffect } from 'react'
import { Search, Trophy, Users, X, Plus, MapPin } from 'lucide-react'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { useMountains } from '../hooks/useMountains'
import { useAuth } from '../context/AuthContext'
import { PodiumStage, RankRow } from '../components/home/LeaderboardSection'
import LogClimbModal from '../components/hikes/LogClimbModal'

export default function Leaderboard() {
  const [activeMountain, setActiveMountain] = useState('all')
  const [mountainQuery, setMountainQuery] = useState('')
  const [mountainDropdownOpen, setMountainDropdownOpen] = useState(false)
  const [activeMetric, setActiveMetric] = useState('totalKm')
  const [climbModalOpen, setClimbModalOpen] = useState(false)
  const { mountains } = useMountains()
  const { leaderboard, loading } = useLeaderboard(activeMountain, activeMetric, 50)
  const { user, openLoginModal } = useAuth()
  const mountainBoxRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (mountainBoxRef.current && !mountainBoxRef.current.contains(e.target)) {
        setMountainDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const matchingMountains = useMemo(() => {
    const q = mountainQuery.trim().toLowerCase()
    if (!q) return mountains.slice(0, 8)
    return mountains
      .filter(
        (m) =>
          m.name?.toLowerCase().includes(q) ||
          m.location?.toLowerCase().includes(q)
      )
      .slice(0, 8)
  }, [mountains, mountainQuery])

  const handleSelectMountain = (m) => {
    setActiveMountain(m.id)
    setMountainQuery(m.name)
    setMountainDropdownOpen(false)
  }

  const handleClearMountain = () => {
    setActiveMountain('all')
    setMountainQuery('')
    setMountainDropdownOpen(false)
  }

  const showPodium = leaderboard.length > 0
  const top3 = showPodium ? leaderboard.slice(0, 3) : []
  const tableEntries = showPodium ? leaderboard.slice(3) : leaderboard

  const handleLogClick = () => {
    if (user) {
      setClimbModalOpen(true)
    } else {
      openLoginModal()
    }
  }

  return (
    <div className="flex-1 bg-slate-50/60 dark:bg-slate-950">
      {/* Header */}
      <section className="bg-white dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 py-14 lg:py-20">
        <div className="section-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sunrise-600 dark:text-sunrise-400 mb-2">
                Hikers & Tour Guides
              </span>
              <h1 className="section-title mb-3">Community Leaderboard</h1>
              <p className="section-subtitle">
                Hikers and Certified Tour Guides rank together by distance and summit elevation—each displaying their official role badge.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogClick}
              className="btn btn-primary self-start md:self-auto shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{user ? 'Log a Climb' : 'Sign In to Join'}</span>
            </button>
          </div>

          {/* Filter & Search Controls */}
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            {/* Searchable Mountain Filter */}
            <div ref={mountainBoxRef} className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={mountainQuery}
                onFocus={() => setMountainDropdownOpen(true)}
                onChange={(e) => {
                  setMountainQuery(e.target.value)
                  setMountainDropdownOpen(true)
                  if (!e.target.value.trim()) setActiveMountain('all')
                }}
                placeholder="Search a mountain to filter leaderboard..."
                aria-label="Search mountain filter"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-forest-950 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sunrise-500/40 focus:border-sunrise-500"
              />
              {(mountainQuery || activeMountain !== 'all') && (
                <button
                  type="button"
                  onClick={handleClearMountain}
                  aria-label="Clear mountain filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {mountainDropdownOpen && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-30 max-h-64 overflow-y-auto">
                  <button
                    type="button"
                    onClick={handleClearMountain}
                    className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                      activeMountain === 'all'
                        ? 'font-semibold text-sunrise-600 dark:text-sunrise-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>All Mountains</span>
                    {activeMountain === 'all' && <span className="text-[11px]">Active</span>}
                  </button>
                  {matchingMountains.length === 0 ? (
                    <p className="px-3.5 py-2.5 text-xs text-slate-400">
                      No matching mountains found.
                    </p>
                  ) : (
                    matchingMountains.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSelectMountain(m)}
                        className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                          activeMountain === m.id
                            ? 'font-semibold text-sunrise-600 dark:text-sunrise-400 bg-sunrise-500/5'
                            : 'text-forest-950 dark:text-slate-100'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="h-3.5 w-3.5 text-sunrise-500 shrink-0" />
                          <span className="truncate">{m.name}</span>
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {m.elevation ? `${m.elevation}m` : ''}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start lg:self-auto shrink-0">
              {[
                { id: 'totalKm', label: 'Total KM' },
                { id: 'highestElevation', label: 'Highest Peak' },
              ].map((metric) => (
                <button
                  key={metric.id}
                  type="button"
                  onClick={() => setActiveMetric(metric.id)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeMetric === metric.id
                      ? 'bg-white dark:bg-slate-950 text-sunrise-600 dark:text-sunrise-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-forest-950 dark:hover:text-white'
                  }`}
                >
                  {metric.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="section-container">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card h-64 animate-pulse bg-slate-200/70 dark:bg-slate-800/60" />
              ))}
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="card p-12 text-center max-w-lg mx-auto">
              <Trophy className="h-10 w-10 text-slate-400 mx-auto mb-3" />
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-2">
                No climbers found
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                No ranked hikers or guides matched your current mountain filter.
              </p>
              <button
                type="button"
                onClick={handleClearMountain}
                className="btn btn-outline"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {showPodium && <PodiumStage entries={top3} metric={activeMetric} />}

              {tableEntries.length > 0 && (
                <div className="card overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <h2 className="font-heading font-bold text-base sm:text-lg text-forest-950 dark:text-slate-50">
                      {showPodium ? 'Ranked Climbers' : 'Search Results'}
                    </h2>
                    <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      <Users className="h-4 w-4" aria-hidden="true" />
                      <span>{leaderboard.length} climbers</span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <th className="px-6 py-3.5 font-semibold w-20">Rank</th>
                          <th className="px-6 py-3.5 font-semibold">Climber & Role</th>
                          <th className="px-6 py-3.5 font-semibold hidden sm:table-cell">Logged Hikes</th>
                          <th className="px-6 py-3.5 font-semibold text-right">
                            {activeMetric === 'totalKm' ? 'Distance' : 'Max Elevation'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                        {tableEntries.map((entry, idx) => (
                          <RankRow
                            key={entry.uid}
                            entry={entry}
                            rank={entry.rank || (showPodium ? idx + 4 : idx + 1)}
                            metric={activeMetric}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <LogClimbModal isOpen={climbModalOpen} onClose={() => setClimbModalOpen(false)} />
    </div>
  )
}
