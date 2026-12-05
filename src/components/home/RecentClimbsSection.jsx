import { Link } from 'react-router-dom'
import { Mountain, Calendar, Plus, ArrowUpRight } from 'lucide-react'
import { useRecentClimbs } from '../../hooks/useRecentClimbs'
import { useAuth } from '../../context/AuthContext'
import RoleBadge from '../ui/RoleBadge'

export default function RecentClimbsSection({ onOpenLogClimb }) {
  const { climbs, loading: climbsLoading } = useRecentClimbs(6)
  const { user, openLoginModal } = useAuth()

  const handleAction = () => {
    if (user) {
      onOpenLogClimb?.()
    } else {
      openLoginModal()
    }
  }

  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200/70 dark:border-slate-800/80">
      <div className="section-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sunrise-600 dark:text-sunrise-400 mb-2">
              Live Trail Feed
            </span>
            <h2 className="section-title mb-3">Recent Community Summits</h2>
            <p className="section-subtitle">
              Verified climbs logged by Hikers and Certified Tour Guides across our community.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAction}
            className="btn btn-primary self-start md:self-auto shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Log Your Adventure</span>
          </button>
        </div>

        {climbsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card h-40 animate-pulse bg-slate-200/70 dark:bg-slate-800/60" />
            ))}
          </div>
        ) : climbs.length === 0 ? (
          <div className="card px-8 py-12 sm:py-14 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400 flex items-center justify-center mx-auto mb-4">
              <Mountain className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="font-heading text-lg sm:text-xl font-bold text-forest-950 dark:text-slate-50 mb-1.5">
              No Verified Summits Yet
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto mb-6">
              Submit your climb log with a summit proof link—once verified, your achievement appears here.
            </p>
            <button
              type="button"
              onClick={handleAction}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Log First Climb</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {climbs.map((climb) => (
              <article
                key={climb.id}
                className="card p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                {/* Hiker Header + Date */}
                <div className="flex items-center justify-between gap-3">
                  <Link
                    to={climb.uid ? `/hikers/${climb.uid}` : '/leaderboard'}
                    className="flex items-center gap-3 min-w-0 group/hiker"
                  >
                    <img
                      src={
                        climb.userPhoto ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${climb.uid}`
                      }
                      alt={climb.userName}
                      className="w-10 h-10 rounded-full object-cover bg-slate-100 dark:bg-slate-800 ring-2 ring-slate-100 dark:ring-slate-800 shrink-0"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <p className="font-heading font-bold text-sm text-forest-950 dark:text-slate-100 group-hover/hiker:text-sunrise-600 dark:group-hover/hiker:text-sunrise-400 transition-colors truncate">
                        {climb.userName}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <RoleBadge role={climb.userRole} size="xs" />
                      </div>
                    </div>
                  </Link>

                  {climb.date && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 dark:text-slate-500 shrink-0">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      <span>{climb.date}</span>
                    </span>
                  )}
                </div>

                {/* Highlighted Summit Box */}
                <Link
                  to={climb.mountainId ? `/mountains/${climb.mountainId}` : '/mountains'}
                  className="group/peak flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-sunrise-50/60 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400 flex items-center justify-center shrink-0">
                      <Mountain className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="font-heading font-bold text-sm text-forest-950 dark:text-slate-100 group-hover/peak:text-sunrise-600 dark:group-hover/peak:text-sunrise-400 transition-colors truncate">
                      {climb.mountainName}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="font-mono text-xs font-bold text-sunrise-600 dark:text-sunrise-400">
                      {Number(climb.maxElevation || 0).toLocaleString()} masl
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover/peak:text-sunrise-500 transition-colors" aria-hidden="true" />
                  </div>
                </Link>

                {/* Optional Trail Note */}
                {climb.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed italic">
                    “{climb.notes}”
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
