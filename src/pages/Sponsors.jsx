import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Coffee, Heart, Calendar, ArrowUpRight, Sparkles } from 'lucide-react'
import { getSponsors } from '../lib/firestore'
import { Skeleton } from '../components/ui/Skeleton'

const SPONSORS_PER_PAGE = 12

function formatPhp(amount) {
  const num = Number(amount) || 0
  return `₱${num.toLocaleString('en-PH', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

export default function Sponsors() {
  const [sponsors, setSponsors] = useState([])
  const [loading, setLoading] = useState(true)
  const [visibleCount, setVisibleCount] = useState(SPONSORS_PER_PAGE)

  const loadSponsors = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getSponsors()
      setSponsors(data || [])
    } catch (err) {
      console.error('Failed to load sponsors:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSponsors()
    window.addEventListener('summitlog:data-updated', loadSponsors)
    return () => window.removeEventListener('summitlog:data-updated', loadSponsors)
  }, [loadSponsors])

  const totalAmount = sponsors.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)
  const visibleSponsors = sponsors.slice(0, visibleCount)
  const remainingCount = Math.max(0, sponsors.length - visibleSponsors.length)

  return (
    <div className="flex-1 bg-slate-50/70 dark:bg-slate-950 py-10 lg:py-14">
      <div className="section-container max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold mb-3">
              <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Community Backers</span>
            </span>
            <h1 className="section-title mb-3">SummitLog Sponsors</h1>
            <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
              Thank you to the hikers and supporters who help keep SummitLog fast, free, and ad-free for the Philippine mountaineering community.
            </p>
          </div>

          <Link
            to="/buy-me-a-coffee"
            className="btn bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/25 shrink-0 self-start md:self-auto"
          >
            <Coffee className="h-4 w-4" aria-hidden="true" />
            <span>Become a Sponsor</span>
          </Link>
        </div>

        {/* Community Support Total */}
        {!loading && totalAmount > 0 && (
          <div className="max-w-xs">
            <div className="card p-4 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Community Support
              </p>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {formatPhp(totalAmount)}
              </p>
            </div>
          </div>
        )}

        {/* Sponsor Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card p-6 space-y-4">
                <div className="flex items-center gap-3.5">
                  <Skeleton className="w-12 h-12 rounded-full shrink-0" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-8 w-1/3" />
              </div>
            ))}
          </div>
        ) : sponsors.length === 0 ? (
          <div className="card p-10 sm:p-14 text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
              <Coffee className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-2">
              Be Our First Community Sponsor
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              Supporters are featured here and receive the exclusive animated Coffee Sponsor collectible sticker on their hiker profile.
            </p>
            <Link
              to="/buy-me-a-coffee"
              className="btn bg-amber-500 hover:bg-amber-600 text-white justify-center"
            >
              <Coffee className="h-4 w-4" aria-hidden="true" />
              <span>Support SummitLog</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleSponsors.map((sponsor) => {
                const hasProfile = Boolean(sponsor.uid)
                const avatarEl = sponsor.photoURL ? (
                  <img
                    src={sponsor.photoURL}
                    alt={sponsor.name}
                    loading="lazy"
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-400/50 bg-slate-100 dark:bg-slate-800 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center ring-2 ring-amber-400/40 shrink-0 shadow-sm">
                    <Coffee className="h-5 w-5" aria-hidden="true" />
                  </div>
                )

                return (
                  <article
                    key={sponsor.id}
                    className="card p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-amber-400/60 dark:hover:border-amber-500/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {avatarEl}
                        <div className="min-w-0">
                          {hasProfile ? (
                            <Link
                              to={`/hikers/${sponsor.uid}`}
                              className="font-heading text-base font-bold text-forest-950 dark:text-slate-50 hover:text-sunrise-600 dark:hover:text-sunrise-400 inline-flex items-center gap-1 transition-colors max-w-full"
                            >
                              <span className="truncate">{sponsor.name}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                            </Link>
                          ) : (
                            <h2 className="font-heading text-base font-bold text-forest-950 dark:text-slate-50 truncate">
                              {sponsor.name}
                            </h2>
                          )}
                          <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            <span>Coffee Sponsor</span>
                          </div>
                        </div>
                      </div>

                      {Number(sponsor.amount) > 0 && (
                        <div className="text-right shrink-0">
                          <span className="inline-block font-mono text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400">
                            {formatPhp(sponsor.amount)}
                          </span>
                        </div>
                      )}
                    </div>

                    {sponsor.date && (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800/70">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <span>Sponsored on {sponsor.date}</span>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>

            {remainingCount > 0 && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + SPONSORS_PER_PAGE)}
                  className="btn bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-forest-950 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer"
                >
                  Show More Sponsors ({remainingCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
