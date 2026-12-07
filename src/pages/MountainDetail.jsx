import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Mountain,
  MapPin,
  Compass,
  Star,
  Trophy,
  ImageOff,
  Search,
  ExternalLink,
  X,
} from 'lucide-react'
import { FacebookIcon } from '../components/home/GuidesSection'
import MountainWeatherCard from '../components/mountains/MountainWeatherCard'
import { useMountain } from '../hooks/useMountain'
import { useGuidesByMountain } from '../hooks/useGuides'
import { useLeaderboard } from '../hooks/useLeaderboard'
import {
  DIFFICULTY_STYLES,
  normalizeTrails,
  safeExternalUrl,
} from '../lib/constants'
import { Skeleton } from '../components/ui/Skeleton'
import RoleBadge from '../components/ui/RoleBadge'
import GuideReviewsModal from '../components/guides/GuideReviewsModal'

export default function MountainDetail() {
  const { id } = useParams()
  const { mountain, loading, error } = useMountain(id)
  const { guides, loading: guidesLoading } = useGuidesByMountain(id)
  const { leaderboard } = useLeaderboard(id, 'totalMasl', 5)
  const [activeReviewGuide, setActiveReviewGuide] = useState(null)
  const [mapModalOpen, setMapModalOpen] = useState(false)
  const [guideSearch, setGuideSearch] = useState('')

  const filteredMountainGuides = guideSearch.trim()
    ? guides.filter((g) =>
        g.name?.toLowerCase().includes(guideSearch.trim().toLowerCase())
      )
    : guides

  if (loading) {
    return (
      <section className="py-16 lg:py-20 bg-slate-50 dark:bg-slate-950 flex-1">
        <div className="section-container space-y-8">
          <Skeleton variant="button" />
          <div className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 card p-8 space-y-4">
              <Skeleton variant="title" />
              <Skeleton variant="text" />
              <Skeleton variant="text" />
            </div>
            <div className="card p-6 space-y-4">
              <Skeleton variant="title" />
              <Skeleton variant="text" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error || !mountain) {
    return (
      <section className="py-20 bg-slate-50 dark:bg-slate-950 flex-1">
        <div className="section-container max-w-lg mx-auto text-center card p-10">
          <h1 className="font-display text-3xl font-bold text-forest-950 dark:text-slate-50 mb-3">
            Mountain Not Found
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            {error || 'This mountain could not be found in the directory.'}
          </p>
          <Link to="/mountains" className="btn btn-primary">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Mountains</span>
          </Link>
        </div>
      </section>
    )
  }

  const {
    name,
    location,
    elevation,
    difficulty = 'moderate',
    distanceKm,
    coverImage,
    description,
    mapLocation,
    trails = [],
  } = mountain

  const mapQuery = (
    mapLocation?.trim() || `${name || ''}${location ? `, ${location}` : ''}, Philippines`
  ).trim()
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    mapQuery
  )}&t=p&z=12&ie=UTF8&iwloc=&output=embed`
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapQuery
  )}`

  return (
    <div className="flex-1 bg-slate-50/70 dark:bg-slate-950 py-10 lg:py-14">
      <div className="section-container">
        <Link
          to="/mountains"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-sunrise-600 dark:hover:text-sunrise-400 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Mountains</span>
        </Link>

        {/* Hero Cover Card */}
        <div className="relative h-72 sm:h-[380px] rounded-3xl overflow-hidden mb-7 shadow-xl bg-slate-900">
          {coverImage ? (
            <img
              src={coverImage}
              alt={name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-forest-950 to-slate-950 flex flex-col items-center justify-center gap-2.5 pb-16 text-slate-400">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <ImageOff className="h-6 w-6 text-slate-400" aria-hidden="true" />
              </div>
              <span className="text-xs sm:text-sm font-medium tracking-wide text-slate-400">
                No Cover Photo Yet
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 flex flex-row items-end justify-between gap-3 sm:gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
                <span
                  className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider ${
                    DIFFICULTY_STYLES[difficulty] || DIFFICULTY_STYLES.moderate
                  }`}
                >
                  {difficulty}
                </span>
                <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-[10px] sm:text-[11px] font-mono font-semibold">
                  {elevation?.toLocaleString()} masl
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-5xl font-bold text-white leading-tight mb-1 sm:mb-1.5 truncate">
                {name}
              </h1>
              <p className="inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm text-slate-200 max-w-full">
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-sunrise-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{location}</span>
              </p>
            </div>

            {/* Mobile: Clean Map Button that opens a centered Map Popup */}
            <button
              type="button"
              onClick={() => setMapModalOpen(true)}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-semibold shadow-lg transition-colors cursor-pointer shrink-0"
            >
              <MapPin className="h-3.5 w-3.5 text-sunrise-400 shrink-0" aria-hidden="true" />
              <span>Map</span>
            </button>

            {/* Tablet & Desktop: Floating Mini-Map */}
            <div className="hidden sm:block relative sm:w-48 sm:h-32 md:w-64 md:h-40 rounded-2xl overflow-hidden shadow-2xl ring-2 ring-white/25 bg-slate-900 shrink-0">
              <iframe
                title={`${name} map location`}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
                allowFullScreen
              />
              <a
                href={mapOpenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/80 hover:bg-slate-950 text-white text-[10px] font-semibold backdrop-blur-sm shadow transition-colors"
              >
                <span>Open Map</span>
                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Compact Live Trail Weather Bar (immediately visible below Hero) */}
        <MountainWeatherCard mountain={mountain} />

        {/* Balanced 2-Column Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Unified Overview + Top Peak Climbers */}
          <div className="lg:col-span-7 space-y-6">
            <div className="card p-6 sm:p-7 space-y-6">
              {/* Full-Width 2-Column Quick Facts Strip */}
              <div className="grid grid-cols-2 divide-x divide-slate-200/80 dark:divide-slate-800 pb-5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-center sm:justify-start gap-3 pr-4 sm:px-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400 flex items-center justify-center shrink-0">
                    <Mountain className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Summit
                    </p>
                    <p className="font-mono text-sm sm:text-base font-bold text-forest-950 dark:text-slate-100 truncate">
                      {elevation?.toLocaleString()} masl
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-3 pl-4 sm:px-6 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-forest-500/10 dark:bg-emerald-500/15 text-forest-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Difficulty
                    </p>
                    <p className="text-sm sm:text-base font-bold capitalize text-forest-950 dark:text-slate-100 truncate">
                      {difficulty}
                    </p>
                  </div>
                </div>
              </div>

              {/* Mountain Overview */}
              <div>
                <h2 className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 mb-2">
                  About {name}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {description}
                </p>
              </div>

              {/* Trails & Safety Notes (if present) */}
              {trails.length > 0 && (
                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                  <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                    Established Trail Routes
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {normalizeTrails(trails, distanceKm).map((trail) => (
                      <span
                        key={trail.name}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest-50 dark:bg-slate-800 border border-forest-200/70 dark:border-slate-700 text-xs font-medium text-forest-800 dark:text-slate-200"
                      >
                        <span>{trail.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Top Peak Climbers */}
            {leaderboard.length > 0 && (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-base font-bold text-forest-950 dark:text-slate-50 inline-flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-sunrise-500" />
                    <span>Top Peak Climbers</span>
                  </h2>
                  <Link
                    to="/leaderboard"
                    className="text-xs font-semibold text-sunrise-600 dark:text-sunrise-400 hover:underline"
                  >
                    Full Board
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {leaderboard.slice(0, 5).map((entry, idx) => (
                    <div
                      key={entry.uid}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
                    >
                      <Link
                        to={`/hikers/${entry.uid}`}
                        className="flex items-center gap-2.5 min-w-0 flex-1 group/hiker"
                      >
                        <span className="w-5 sm:w-6 text-xs font-mono font-bold text-slate-400 shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="relative shrink-0">
                          <img
                            src={
                              entry.photoURL ||
                              `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.uid}`
                            }
                            alt={entry.displayName}
                            className="w-8 h-8 rounded-full object-cover bg-slate-100 dark:bg-slate-800"
                          />
                          <RoleBadge
                            role={entry.role}
                            iconOnly
                            className="sm:hidden absolute -bottom-0.5 -right-0.5"
                          />
                        </div>
                        <span className="font-semibold text-forest-950 dark:text-slate-200 group-hover/hiker:text-sunrise-600 dark:group-hover/hiker:text-sunrise-400 transition-colors truncate">
                          {entry.displayName}
                        </span>
                        <span className="hidden sm:inline-flex shrink-0">
                          <RoleBadge role={entry.role} size="xs" />
                        </span>
                      </Link>
                      <span className="font-mono text-xs font-bold text-sunrise-600 dark:text-sunrise-400 shrink-0">
                        {Number((entry.totalMasl ?? entry.highestElevation ?? elevation) || 0).toLocaleString()} masl
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Accredited Guides */}
          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            {/* Accredited Guides Card */}
            <div className="card p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-heading text-base font-bold text-forest-950 dark:text-slate-50">
                    Accredited Guides
                  </h3>
                  {!guidesLoading && guides.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
                      {guides.length}
                    </span>
                  )}
                </div>
                <Link
                  to="/guides"
                  className="text-xs font-semibold text-sunrise-600 dark:text-sunrise-400 hover:underline"
                >
                  All Guides
                </Link>
              </div>

              {!guidesLoading && guides.length > 3 && (
                <div className="relative mb-3.5">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={guideSearch}
                    onChange={(e) => setGuideSearch(e.target.value)}
                    placeholder="Search guide name..."
                    aria-label="Search accredited guides"
                    className="w-full pl-8.5 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-forest-950 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>
              )}

              {guidesLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-20 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  ))}
                </div>
              ) : guides.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  No specific guides listed yet. Browse our{' '}
                  <Link to="/guides" className="text-sunrise-600 dark:text-sunrise-400 font-medium hover:underline">
                    guide directory
                  </Link>
                  .
                </p>
              ) : filteredMountainGuides.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                  No guides matched “{guideSearch}”.
                </p>
              ) : (
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {filteredMountainGuides.map((guide) => (
                    <div
                      key={guide.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-3 mb-2.5">
                        <img
                          src={
                            guide.photoURL ||
                            guide.photoUrl ||
                            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300'
                          }
                          alt={guide.name}
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                          loading="lazy"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-sm text-forest-950 dark:text-slate-100 truncate">
                            {guide.name}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span>{guide.experience} yrs exp ·</span>
                            <button
                              type="button"
                              onClick={() => setActiveReviewGuide(guide)}
                              className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold hover:underline cursor-pointer"
                            >
                              <Star className="h-3 w-3 fill-current" />
                              {Number(guide.reviewsCount) > 0 && Number(guide.rating) > 0
                                ? `${Number(guide.rating).toFixed(1)} (${guide.reviewsCount})`
                                : 'Rate'}
                            </button>
                          </p>
                        </div>
                      </div>
                      {safeExternalUrl(guide.facebookUrl, { allowBareDomain: true }) ? (
                        <a
                          href={safeExternalUrl(guide.facebookUrl, { allowBareDomain: true })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-xs font-semibold text-white transition-colors shadow-sm"
                        >
                          <FacebookIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>Message on Facebook</span>
                        </a>
                      ) : (
                        <span className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs font-medium text-slate-400 dark:text-slate-500">
                          <FacebookIcon className="h-3.5 w-3.5 shrink-0 opacity-60" />
                          <span>Facebook Not Linked</span>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      <GuideReviewsModal
        isOpen={Boolean(activeReviewGuide)}
        onClose={() => setActiveReviewGuide(null)}
        guide={activeReviewGuide}
      />

      {/* Centered Map Popup Modal (Mobile) */}
      {mapModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setMapModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${name} map`}
        >
          <div
            className="w-full max-w-md rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 flex items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800">
              <div className="min-w-0">
                <h3 className="font-heading text-sm font-bold text-forest-950 dark:text-slate-50 truncate">
                  {name}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMapModalOpen(false)}
                aria-label="Close map"
                className="p-1.5 rounded-lg text-slate-400 hover:text-forest-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="w-full h-72 bg-slate-100 dark:bg-slate-950">
              <iframe
                title={`${name} terrain map`}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-end bg-slate-50/80 dark:bg-slate-900/90 border-t border-slate-200/80 dark:border-slate-800">
              <a
                href={mapOpenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary text-xs py-2 px-4"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
