import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Compass, MapPin } from 'lucide-react'

export default function HeroParallax({ mountains = [] }) {

  const featuredPeaks = useMemo(() => {
    return [...mountains]
      .sort((a, b) => (Number(b.elevation) || 0) - (Number(a.elevation) || 0))
      .slice(0, 3)
  }, [mountains])

  return (
    <section className="relative min-h-[80vh] sm:min-h-[90vh] w-full overflow-hidden bg-slate-950 text-white flex flex-col justify-center pt-20 sm:pt-24 pb-16 sm:pb-24">
      {/* Static Mountain Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-75"
          style={{ backgroundImage: "url('/hero-banner.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/68 to-forest-950/95" />
      </div>

      {/* Top Spacer for Visual Balance */}
      <div className="h-4 sm:h-6" aria-hidden="true" />

      {/* Center Hero Copy & CTAs */}
      <div className="relative z-10 section-container py-8 sm:py-16 lg:py-20 text-center">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-alpine font-extrabold uppercase text-[clamp(2rem,8.4vw,5.75rem)] text-white leading-[1.02] whitespace-nowrap drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)] mb-4 sm:mb-6">
            Every Climb <span className="text-sunrise-400">Has a Story.</span>
          </h1>

          <p className="text-sm sm:text-lg lg:text-xl text-slate-200/90 mb-7 sm:mb-10 max-w-2xl mx-auto leading-relaxed px-2">
            Track your ascents, compete on verified trail leaderboards, and connect with accredited local tour guides across the archipelago.
          </p>

          <div className="flex items-center justify-center mb-8 sm:mb-12">
            <Link
              to="/mountains"
              className="w-full sm:w-auto btn bg-forest-700 hover:bg-forest-600 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white px-7 py-3.5 text-base font-semibold shadow-lg shadow-black/30"
            >
              <Compass className="h-5 w-5" aria-hidden="true" />
              <span>Explore Mountains</span>
            </Link>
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
    </section>
  )
}
