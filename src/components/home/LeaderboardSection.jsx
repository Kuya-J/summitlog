import { useState, useMemo, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Users, ArrowRight, Crown, Plus, Search, X, MapPin } from 'lucide-react'
import { useLeaderboard } from '../../hooks/useLeaderboard'
import { useAuth } from '../../context/AuthContext'
import RoleBadge from '../ui/RoleBadge'

export default function LeaderboardSection({ mountains = [], onOpenLogClimb }) {
  const [activeMountain, setActiveMountain] = useState('all')
  const [mountainQuery, setMountainQuery] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [activeMetric, setActiveMetric] = useState('totalMasl')
  const { leaderboard, loading } = useLeaderboard(activeMountain, activeMetric, 10)
  const { user, openLoginModal } = useAuth()
  const searchBoxRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const selectedMountainObj = useMemo(
    () => mountains.find((m) => m.id === activeMountain) || null,
    [mountains, activeMountain]
  )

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
    setDropdownOpen(false)
  }

  const handleClearMountain = () => {
    setActiveMountain('all')
    setMountainQuery('')
    setDropdownOpen(false)
  }

  const top3 = leaderboard.slice(0, 3)
  const rest = leaderboard.slice(3, 10)

  const handleJoinLeaderboard = () => {
    if (user) {
      onOpenLogClimb?.()
    } else {
      openLoginModal()
    }
  }

  return (
    <section
      id="leaderboard"
      className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/60 border-y border-slate-200/70 dark:border-slate-800/80"
    >
      <div className="section-container">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sunrise-600 dark:text-sunrise-400 mb-2">
              Hikers & Tour Guides
            </span>
            <h2 className="section-title mb-3">Community Leaderboard</h2>
            <p className="section-subtitle">
              Verified Hikers and Certified Tour Guides across the Philippines—ranked by total elevation climbed and verified summits.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={handleJoinLeaderboard}
              className="btn btn-primary text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Log Your Adventure</span>
            </button>
            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-forest-700 dark:text-slate-200 hover:border-sunrise-400 hover:text-sunrise-600 dark:hover:text-sunrise-400 transition-colors text-sm font-semibold"
            >
              <span>Full Board</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Searchable Mountain Filter & Metric Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 mb-8 sm:mb-10">
          <div ref={searchBoxRef} className="relative flex-1 sm:max-w-md">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={mountainQuery}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                setMountainQuery(e.target.value)
                setDropdownOpen(true)
                if (!e.target.value.trim()) setActiveMountain('all')
              }}
              placeholder="Search mountain..."
              aria-label="Search mountain leaderboard"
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

            {dropdownOpen && (
              <div className="absolute left-0 right-0 mt-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-30 max-h-64 overflow-y-auto">
                <button
                  type="button"
                  onClick={handleClearMountain}
                  className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${activeMountain === 'all'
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
                      className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${activeMountain === m.id
                        ? 'font-semibold text-sunrise-600 dark:text-sunrise-400 bg-sunrise-500/5'
                        : 'text-forest-950 dark:text-slate-100'
                        }`}
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <MapPin className="h-3.5 w-3.5 text-sunrise-500 shrink-0" />
                        <span className="truncate">{m.name}</span>
                      </span>
                      <span className="text-[11px] text-slate-400 truncate shrink-0">
                        {m.elevation ? `${m.elevation}m` : ''}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {selectedMountainObj && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 px-1">
                Showing rankings for <strong className="text-forest-950 dark:text-slate-200">{selectedMountainObj.name}</strong>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
            {[
              { id: 'totalMasl', label: 'Total Elevation (masl)' },
              { id: 'hikesCount', label: 'Total Climbs' },
            ].map((metric) => (
              <button
                key={metric.id}
                type="button"
                onClick={() => setActiveMetric(metric.id)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap text-center ${activeMetric === metric.id
                  ? 'bg-white dark:bg-slate-950 text-sunrise-600 dark:text-sunrise-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-forest-950 dark:hover:text-white'
                  }`}
              >
                {metric.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-6 h-56 animate-pulse bg-slate-200/70 dark:bg-slate-800/60" />
            ))}
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="card p-12 text-center max-w-xl mx-auto">
            <Trophy className="h-10 w-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 mb-1">
              No Ranked Climbers Yet
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
              Verified climbs submitted by Hikers and Tour Guides will populate this leaderboard automatically.
            </p>
            <button type="button" onClick={handleJoinLeaderboard} className="btn btn-primary text-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Be the First to Log an Adventure</span>
            </button>
          </div>
        ) : (
          <>
            {/* Top 3 Podium Cards */}
            <PodiumStage entries={top3} metric={activeMetric} className="mb-8" />

            {/* Ranks 4-10 Horizontal Row Bars */}
            {rest.length > 0 && (
              <div className="max-w-4xl mx-auto space-y-2.5">
                <div className="flex items-center justify-between px-1 pb-1">
                  <h3 className="font-heading font-bold text-sm sm:text-base text-forest-950 dark:text-slate-100">
                    Ranked Climbers
                  </h3>
                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{leaderboard.length} climbers</span>
                  </div>
                </div>
                {rest.map((entry, idx) => (
                  <RankRow
                    key={entry.uid}
                    entry={entry}
                    rank={entry.rank || idx + 4}
                    metric={activeMetric}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export function PodiumStage({ entries = [], metric, className = '' }) {
  if (!entries.length) return null

  const first = entries[0] || null
  const second = entries[1] || null
  const third = entries[2] || null

  // Single climber: show comfortably sized centered card instead of squeezing into 1/3 width
  if (first && !second && !third) {
    return (
      <div className={`max-w-[260px] sm:max-w-[290px] mx-auto pt-2 sm:pt-4 ${className}`}>
        <PodiumCard entry={first} rank={1} metric={metric} />
      </div>
    )
  }

  // Two climbers: balanced 2-column stage
  if (first && second && !third) {
    return (
      <div className={`max-w-md sm:max-w-2xl mx-auto pt-2 sm:pt-4 ${className}`}>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 items-end">
          <PodiumCard entry={second} rank={2} metric={metric} />
          <PodiumCard entry={first} rank={1} metric={metric} />
        </div>
      </div>
    )
  }

  return (
    <div className={`max-w-4xl mx-auto pt-2 sm:pt-4 ${className}`}>
      <div className="grid grid-cols-[1fr_1.18fr_1fr] sm:grid-cols-3 gap-2 sm:gap-4 items-end">
        {/* Left: 2nd Place */}
        <div className="min-w-0">
          {second ? <PodiumCard entry={second} rank={2} metric={metric} /> : <div />}
        </div>

        {/* Center: 1st Place (Elevated Champion) */}
        <div className="min-w-0">
          {first && <PodiumCard entry={first} rank={1} metric={metric} />}
        </div>

        {/* Right: 3rd Place */}
        <div className="min-w-0">
          {third ? <PodiumCard entry={third} rank={3} metric={metric} /> : <div />}
        </div>
      </div>
    </div>
  )
}

export function PodiumCard({ entry, rank, metric }) {
  const rankStyles = {
    1: {
      ring: 'ring-2 sm:ring-4 ring-amber-400 shadow-lg shadow-amber-500/25',
      avatarSize: 'w-14 h-14 sm:w-24 sm:h-24',
      stepPadding: 'pt-6 pb-5 sm:pt-9 sm:pb-10',
      cardAccent:
        'border-amber-400/70 dark:border-amber-500/50 bg-gradient-to-b from-amber-50/90 via-white to-white dark:from-amber-950/35 dark:via-slate-900 dark:to-slate-900 shadow-xl shadow-amber-500/10',
      badge: 'bg-amber-500 text-white',
    },
    2: {
      ring: 'ring-2 sm:ring-4 ring-slate-300 dark:ring-slate-500 shadow-md',
      avatarSize: 'w-12 h-12 sm:w-20 sm:h-20',
      stepPadding: 'pt-4 pb-3.5 sm:pt-6 sm:pb-6',
      cardAccent:
        'border-slate-300/80 dark:border-slate-700 bg-gradient-to-b from-slate-100/80 via-white to-white dark:from-slate-800/40 dark:via-slate-900 dark:to-slate-900 shadow-md',
      badge: 'bg-slate-500 text-white',
    },
    3: {
      ring: 'ring-2 sm:ring-4 ring-sunrise-400/70 dark:ring-sunrise-700 shadow-md',
      avatarSize: 'w-12 h-12 sm:w-20 sm:h-20',
      stepPadding: 'pt-3.5 pb-3 sm:pt-5 sm:pb-4',
      cardAccent:
        'border-sunrise-300/70 dark:border-sunrise-800/60 bg-gradient-to-b from-sunrise-50/80 via-white to-white dark:from-sunrise-950/25 dark:via-slate-900 dark:to-slate-900 shadow-md',
      badge: 'bg-sunrise-600 text-white',
    },
  }

  const style = rankStyles[rank] || rankStyles[3]
  const formattedMetric =
    metric === 'hikesCount'
      ? `${Number(entry.hikesCount || 0)} ${Number(entry.hikesCount || 0) === 1 ? 'climb' : 'climbs'}`
      : `${Number((entry.totalMasl ?? entry.highestElevation) || 0).toLocaleString()} masl`

  return (
    <div
      className={`w-full rounded-2xl sm:rounded-3xl border-2 ${style.cardAccent} px-2 sm:px-5 ${style.stepPadding} flex flex-col items-center text-center relative transition-transform duration-200 hover:-translate-y-0.5`}
    >
      <Link to={`/hikers/${entry.uid}`} className="group/hiker flex flex-col items-center w-full min-w-0">
        <div className="relative mb-2.5 sm:mb-4">
          {rank === 1 && (
            <Crown
              className="absolute -top-4 sm:-top-5 left-1/2 -translate-x-1/2 -rotate-6 h-5 w-5 sm:h-7 sm:w-7 fill-amber-400 text-amber-500 drop-shadow-[0_2px_4px_rgba(245,158,11,0.55)] z-10 pointer-events-none"
              aria-hidden="true"
            />
          )}
          <img
            src={entry.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.uid}`}
            alt={entry.displayName}
            className={`${style.avatarSize} rounded-full object-cover bg-slate-100 dark:bg-slate-800 ${style.ring}`}
            loading="lazy"
          />
          <span
            className={`absolute -bottom-1.5 sm:-bottom-2 left-1/2 -translate-x-1/2 px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-mono font-bold shadow ${style.badge}`}
          >
            #{rank}
          </span>
        </div>

        <div className="flex flex-col items-center justify-center gap-1 mt-0.5 w-full min-w-0">
          <h3 className="font-heading text-xs sm:text-base font-bold text-forest-950 dark:text-slate-50 group-hover/hiker:text-sunrise-600 dark:group-hover/hiker:text-sunrise-400 transition-colors truncate max-w-full">
            {entry.displayName}
          </h3>
          <span className="inline-flex">
            <RoleBadge role={entry.role} size="xs" />
          </span>
        </div>
      </Link>

      <div className="mt-2 sm:mt-3.5 pt-2 sm:pt-3 border-t border-slate-200/70 dark:border-slate-800 w-full flex items-center justify-around gap-1">
        <div className="min-w-0">
          <div className="hidden sm:block text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {metric === 'hikesCount' ? 'Climbs' : 'Elevation'}
          </div>
          <div className="text-[11px] sm:text-base font-mono font-bold text-sunrise-600 dark:text-sunrise-400 truncate">
            {formattedMetric}
          </div>
        </div>
        <div className="hidden sm:block h-7 w-px bg-slate-200 dark:bg-slate-800" />
        <div className="hidden sm:block">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Climbs
          </div>
          <div className="text-base font-mono font-bold text-forest-950 dark:text-slate-100">
            {entry.hikesCount || 0}
          </div>
        </div>
      </div>
    </div>
  )
}

export function RankRow({ entry, rank, metric }) {
  const formattedMetric =
    metric === 'hikesCount'
      ? `${Number(entry.hikesCount || 0)} ${Number(entry.hikesCount || 0) === 1 ? 'climb' : 'climbs'}`
      : `${Number((entry.totalMasl ?? entry.highestElevation) || 0).toLocaleString()} masl`

  return (
    <Link
      to={`/hikers/${entry.uid}`}
      className="group/hiker card px-3.5 sm:px-5 py-3 flex items-center justify-between gap-3 hover:border-sunrise-400/60 dark:hover:border-sunrise-500/40 transition-all"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 shrink-0">
          #{rank}
        </span>
        <img
          src={entry.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.uid}`}
          alt={entry.displayName}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0"
          loading="lazy"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-heading font-bold text-sm sm:text-base text-forest-950 dark:text-slate-100 group-hover/hiker:text-sunrise-600 dark:group-hover/hiker:text-sunrise-400 transition-colors truncate">
              {entry.displayName}
            </p>
            <span className="hidden sm:inline-flex shrink-0">
              <RoleBadge role={entry.role} size="xs" />
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <span className="sm:hidden inline-flex shrink-0">
              <RoleBadge role={entry.role} size="xs" />
            </span>
            <span className="truncate">
              {entry.hikesCount || 0} {Number(entry.hikesCount || 0) === 1 ? 'climb' : 'climbs'}
            </span>
          </div>
        </div>
      </div>

      <span className="font-mono font-bold text-xs sm:text-base text-sunrise-600 dark:text-sunrise-400 shrink-0">
        {formattedMetric}
      </span>
    </Link>
  )
}
