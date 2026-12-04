import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, Compass, Trophy, MapPin } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function HeroParallax({ mountains = [] }) {
  const { user, isSuperAdmin, openLoginModal } = useAuth()

  const featuredPeaks = useMemo(() => {
    return [...mountains]
      .sort((a, b) => (Number(b.elevation) || 0) - (Number(a.elevation) || 0))
      .slice(0, 3)
  }, [mountains])

  const scrollToStats = () => {
    document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative min-h-[85vh] sm:min-h-screen w-full overflow-hidden bg-slate-950 text-white flex flex-col justify-between pt-20 sm:pt-24">
      {/* Static Mountain Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1920')] bg-cover bg-center opacity-45" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=1920')] bg-cover bg-bottom opacity-25 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/65 to-forest-950/95" />
      </div>

      {/* Top Spacer for Visual Balance */}
      <div className="h-4 sm:h-6" aria-hidden="true" />

      {/* Center Hero Copy & CTAs */}
      <div className="relative z-10 section-container py-8 sm:py-16 lg:py-20 text-center">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-display font-bold text-[clamp(1.5rem,6.2vw,4.5rem)] text-white tracking-tight leading-[1.1] whitespace-nowrap mb-4 sm:mb-6">
            Every Climb <span className="text-sunrise-400">Has a Story.</span>
          </h1>

          <p className="text-sm sm:text-lg lg:text-xl text-slate-200/90 mb-7 sm:mb-10 max-w-2xl mx-auto leading-relaxed px-2">
            Track your ascents, compete on verified trail leaderboards, and connect with accredited local tour guides across the archipelago.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-12">
            <Link
              to="/mountains"
              className="w-full sm:w-auto btn bg-sunrise-500 hover:bg-sunrise-600 text-white px-7 py-3.5 text-base font-semibold shadow-lg shadow-sunrise-500/30"
            >
              <Compass className="h-5 w-5" aria-hidden="true" />
              <span>Explore Mountains</span>
            </Link>
            {user ? (
              <Link
                to={isSuperAdmin ? '/admin' : '/profile'}
                className="w-full sm:w-auto btn bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-sm px-7 py-3.5 text-base font-semibold"
              >
                <Trophy className="h-5 w-5 text-sunrise-300" aria-hidden="true" />
                <span>{isSuperAdmin ? 'Open Dashboard' : 'View My Climb Log'}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="w-full sm:w-auto btn bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-sm px-7 py-3.5 text-base font-semibold cursor-pointer"
              >
                <Trophy className="h-5 w-5 text-sunrise-300" aria-hidden="true" />
                <span>Join with Google</span>
              </button>
            )}
          </div>

          {/* Live Featured Peaks Pills from Database */}
          {featuredPeaks.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-medium mr-1">
                Featured Peaks:
              </span>
              {featuredPeaks.map((peak) => (
                <Link
                  key={peak.id}
                  to={`/mountains/${peak.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-xs sm:text-sm text-slate-200 transition-colors"
                >
                  <MapPin className="h-3.5 w-3.5 text-sunrise-400" aria-hidden="true" />
                  <span className="font-medium">{peak.name}</span>
                  {peak.elevation && (
                    <span className="text-slate-400">
                      · {Number(peak.elevation).toLocaleString()} masl
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <div className="relative z-10 pb-12 sm:pb-20 flex justify-center">
        <button
          type="button"
          onClick={scrollToStats}
          className="inline-flex flex-col items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer group"
          aria-label="Scroll down to community stats"
        >
          <span className="uppercase tracking-widest text-[11px] text-slate-400 group-hover:text-slate-200">
            Scroll
          </span>
          <span className="p-2.5 rounded-full bg-white/10 group-hover:bg-sunrise-500 border border-white/15 transition-colors">
            <ArrowDown className="h-4 w-4" />
          </span>
        </button>
      </div>
    </section>
  )
}
