import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Star, Clock, ArrowRight, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { safeExternalUrl } from '../../lib/constants'
import GuideReviewsModal from '../guides/GuideReviewsModal'

export function FacebookIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

export default function GuidesSection({ guides = [], loading = false }) {
  const { user, openLoginModal } = useAuth()
  return (
    <section id="guides" className="py-14 sm:py-20 lg:py-28 bg-white dark:bg-slate-950">
      <div className="section-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 lg:mb-14">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sunrise-600 dark:text-sunrise-400 mb-2">
              Local Experts
            </span>
            <h2 className="section-title mb-3">Certified Tour Guides</h2>
            <p className="section-subtitle">
              Connect with verified local tour guides and plan your next hiking experience with confidence.
            </p>
          </div>
          <Link
            to="/guides"
            className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-xl bg-forest-50 dark:bg-slate-900 border border-forest-200 dark:border-slate-800 text-forest-700 dark:text-slate-200 hover:border-sunrise-400 hover:text-sunrise-600 dark:hover:text-sunrise-400 transition-colors text-sm font-semibold shrink-0"
          >
            <span>Browse All Guides</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card h-96 animate-pulse bg-slate-100 dark:bg-slate-900" />
            ))}
          </div>
        ) : guides.length === 0 ? (
          <div className="card px-8 py-12 sm:py-14 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-forest-500/10 text-forest-700 dark:bg-sunrise-500/15 dark:text-sunrise-400 flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="font-heading text-lg sm:text-xl font-bold text-forest-950 dark:text-slate-50 mb-1.5">
              Be Our First Accredited Guide
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto mb-6">
              Are you a local mountain guide in the Philippines? Verify your profile to showcase your Facebook page and connect with hikers for free.
            </p>
            {user ? (
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
              >
                <span>Apply as Tour Guide</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <span>Apply as Tour Guide</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {guides.slice(0, 3).map((guide, idx) => (
              <GuideCard key={guide.id} guide={guide} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function GuideCard({ guide, isPreview = false }) {
  const {
    name,
    mountain,
    rating = 0,
    reviewsCount = 0,
    experience = 5,
    specialties = [],
    bio,
    photoURL,
    photoUrl,
    facebookUrl,
  } = guide

  const [reviewsOpen, setReviewsOpen] = useState(false)
  const [overrideStats, setOverrideStats] = useState(null)

  const displayRating = overrideStats ? overrideStats.rating : Number(rating || 0)
  const displayReviewsCount = overrideStats ? overrideStats.reviewsCount : Number(reviewsCount || 0)
  const hasRatings = displayReviewsCount > 0 && displayRating > 0

  const avatarSrc =
    photoURL ||
    photoUrl ||
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600'

  const facebookHref = safeExternalUrl(facebookUrl, { allowBareDomain: true })

  return (
    <>
      <article className="card-hover group flex flex-col h-full">
        <div className="relative h-56 overflow-hidden bg-slate-900">
          <img
            src={avatarSrc}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={isPreview}
              onClick={() => !isPreview && setReviewsOpen(true)}
              title={isPreview ? 'Live hiker ratings appear here' : 'View or add hiker ratings'}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 hover:bg-white text-forest-950 text-xs font-bold shadow-sm transition-colors cursor-pointer disabled:cursor-default"
            >
              <Star
                className={`h-3.5 w-3.5 ${hasRatings ? 'text-amber-500 fill-amber-500' : 'text-amber-500'
                  }`}
                aria-hidden="true"
              />
              {hasRatings ? (
                <>
                  <span>{displayRating.toFixed(1)}</span>
                  <span className="text-slate-500 font-normal">({displayReviewsCount})</span>
                </>
              ) : (
                <span>New · Rate</span>
              )}
            </button>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-forest-700/95 text-white text-xs font-semibold shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              <span>Certified</span>
            </span>
          </div>
        </div>

        <div className="p-6 flex flex-col flex-1">
          <h3 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-1">
            {name}
          </h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-3">
            {mountain && (
              <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full" title={mountain}>
                <MapPin className="h-3.5 w-3.5 text-sunrise-500 shrink-0" aria-hidden="true" />
                <span className="truncate">{mountain}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-forest-500 shrink-0" aria-hidden="true" />
              <span>{experience} yrs experience</span>
            </span>
          </div>

          {bio && (
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4">
              {bio}
            </p>
          )}

          {specialties.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-6">
              {specialties.slice(0, 3).map((spec) => (
                <span
                  key={spec}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2">
            {facebookHref ? (
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 btn bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm py-2.5 justify-center shadow-sm"
              >
                <FacebookIcon className="h-4 w-4 shrink-0" />
                <span>Message on Facebook</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex-1 btn bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 text-sm py-2.5 justify-center cursor-not-allowed"
              >
                <FacebookIcon className="h-4 w-4 shrink-0 opacity-60" />
                <span>Facebook Not Linked</span>
              </button>
            )}
            {!isPreview && (
              <button
                type="button"
                onClick={() => setReviewsOpen(true)}
                title="Rate & Reviews"
                aria-label={`Rate ${name}`}
                className="btn px-3 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/25 shrink-0 cursor-pointer"
              >
                <Star className="h-4 w-4 fill-current" />
              </button>
            )}
          </div>
        </div>
      </article>

      {!isPreview && (
        <GuideReviewsModal
          isOpen={reviewsOpen}
          onClose={() => setReviewsOpen(false)}
          guide={guide}
          onRatingUpdated={(nextRating, nextCount) =>
            setOverrideStats({ rating: nextRating, reviewsCount: nextCount })
          }
        />
      )}
    </>
  )
}
