import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Mountain,
  Clock,
  MapPin,
  Compass,
  Info,
  Star,
  Trophy,
  ImageOff,
  Search,
} from 'lucide-react'
import { FacebookIcon } from '../components/home/GuidesSection'
import { useMountain } from '../hooks/useMountain'
import { useGuidesByMountain } from '../hooks/useGuides'
import { useLeaderboard } from '../hooks/useLeaderboard'
import {
  DIFFICULTY_STYLES,
  normalizeTrails,
  formatMountainDuration,
  safeExternalUrl,
} from '../lib/constants'
import { Skeleton } from '../components/ui/Skeleton'
import RoleBadge from '../components/ui/RoleBadge'
import GuideReviewsModal from '../components/guides/GuideReviewsModal'

export default function MountainDetail() {
  const { id } = useParams()
  const { mountain, loading, error } = useMountain(id)
  const { guides, loading: guidesLoading } = useGuidesByMountain(id)
  const { leaderboard } = useLeaderboard(id, 'totalKm', 5)
  const [activeReviewGuide, setActiveReviewGuide] = useState(null)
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
    trails = [],
    tips,
  } = mountain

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
        <div className="relative h-80 sm:h-[420px] rounded-3xl overflow-hidden mb-10 shadow-xl bg-slate-900">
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
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  DIFFICULTY_STYLES[difficulty] || DIFFICULTY_STYLES.moderate
                }`}
              >
                {difficulty}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs font-semibold">
                {elevation?.toLocaleString()} masl
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-2">
              {name}
            </h1>
            <p className="inline-flex items-center gap-1.5 text-sm sm:text-base text-slate-200">
              <MapPin className="h-4 w-4 text-sunrise-400 shrink-0" aria-hidden="true" />
              <span>{location}</span>
            </p>
          </div>
        </div>

        {/* Main Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Key Trail Facts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DetailStat
                icon={Mountain}
                label="Summit"
                value={`${elevation?.toLocaleString()} masl`}
              />
              <DetailStat icon={Clock} label="Time" value={formatMountainDuration(mountain)} />
              <DetailStat icon={Compass} label="Difficulty" value={difficulty} capitalize />
            </div>

            {/* Overview */}
            <div className="card p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                Mountain Overview
              </h2>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{description}</p>
            </div>

            {/* Trails & Preparation */}
            {(trails.length > 0 || tips) && (
              <div className="card p-6 sm:p-8 space-y-6">
                {trails.length > 0 && (
                  <div>
                    <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                      Established Trail Routes
                    </h2>
                    <div className="flex flex-wrap gap-2.5">
                      {normalizeTrails(trails, distanceKm).map((trail) => (
                        <span
                          key={trail.name}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-50 dark:bg-slate-800 border border-forest-200/70 dark:border-slate-700 text-sm font-medium text-forest-800 dark:text-slate-200"
                        >
                          <span>{trail.name}</span>
                          {trail.distanceKm > 0 && (
                            <span className="font-mono text-xs font-semibold text-sunrise-600 dark:text-sunrise-400">
                              · {trail.distanceKm} km
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {tips && (
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 flex items-start gap-3">
                    <Info className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-200 mb-1">
                        Permit & Safety Notes
                      </h3>
                      <p className="text-sm text-amber-800 dark:text-amber-300/90 leading-relaxed">
                        {tips}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Guides & Top Climbers */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50">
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
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No specific guides listed yet. Browse our{' '}
                  <Link to="/guides" className="text-sunrise-600 hover:underline">
                    guide directory
                  </Link>
                  .
                </p>
              ) : filteredMountainGuides.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                  No guides matched “{guideSearch}”.
                </p>
              ) : (
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {filteredMountainGuides.map((guide) => (
                    <div
                      key={guide.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={
                            guide.photoURL ||
                            guide.photoUrl ||
                            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300'
                          }
                          alt={guide.name}
                          className="w-11 h-11 rounded-full object-cover shrink-0"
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

            {leaderboard.length > 0 && (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 inline-flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-sunrise-500" />
                    <span>Top Peak Climbers</span>
                  </h3>
                  <Link
                    to="/leaderboard"
                    className="text-xs font-semibold text-sunrise-600 dark:text-sunrise-400 hover:underline"
                  >
                    Full Board
                  </Link>
                </div>
                <div className="space-y-3">
                  {leaderboard.slice(0, 5).map((entry, idx) => (
                    <div key={entry.uid} className="flex items-center justify-between gap-3 text-sm">
                      <Link
                        to={`/hikers/${entry.uid}`}
                        className="flex items-center gap-2.5 min-w-0 group/hiker"
                      >
                        <span className="w-6 text-xs font-mono font-bold text-slate-500">
                          #{idx + 1}
                        </span>
                        <img
                          src={
                            entry.photoURL ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.uid}`
                          }
                          alt={entry.displayName}
                          className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 shrink-0"
                        />
                        <span className="font-medium text-forest-950 dark:text-slate-200 group-hover/hiker:text-sunrise-600 dark:group-hover/hiker:text-sunrise-400 transition-colors truncate">
                          {entry.displayName}
                        </span>
                        <RoleBadge role={entry.role} size="xs" />
                      </Link>
                      <span className="font-mono text-xs font-semibold text-sunrise-600 dark:text-sunrise-400 shrink-0">
                        {Number(entry.totalKm || 0).toFixed(1)} km
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      <GuideReviewsModal
        isOpen={Boolean(activeReviewGuide)}
        onClose={() => setActiveReviewGuide(null)}
        guide={activeReviewGuide}
      />
    </div>
  )
}

function DetailStat({ icon: Icon, label, value, capitalize = false }) {
  return (
    <div className="card p-4 sm:p-5">
      <Icon className="h-4 w-4 text-sunrise-500 mb-2" aria-hidden="true" />
      <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">
        {label}
      </div>
      <div
        className={`text-base sm:text-lg font-heading font-bold text-forest-950 dark:text-slate-100 mt-0.5 ${
          capitalize ? 'capitalize' : ''
        }`}
      >
        {value}
      </div>
    </div>
  )
}
