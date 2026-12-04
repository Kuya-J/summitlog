import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X, Star, Trash2, Send, MessageSquare } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  getGuideReviews,
  submitGuideReview,
  deleteGuideReview,
} from '../../lib/firestore'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'

const STAR_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Excellent',
}

export default function GuideReviewsModal({ isOpen, onClose, guide, onRatingUpdated }) {
  const { user, openLoginModal } = useAuth()
  const toast = useToast()

  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedStar, setSelectedStar] = useState(0)
  const [hoverStar, setHoverStar] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const guideId = guide?.id
  const isOwnGuide = Boolean(user?.uid && (user.uid === guideId || user.uid === guide?.uid))
  const existingMine = reviews.find((r) => r.uid === user?.uid)

  useEffect(() => {
    if (!isOpen || !guideId) return
    let mounted = true
    setLoading(true)
    getGuideReviews(guideId)
      .then((list) => {
        if (!mounted) return
        setReviews(list)
        const mine = list.find((r) => r.uid === user?.uid)
        if (mine) {
          setSelectedStar(Number(mine.rating) || 0)
          setComment(mine.comment || '')
        } else {
          setSelectedStar(0)
          setComment('')
        }
      })
      .catch(() => {
        if (mounted) setReviews([])
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [isOpen, guideId, user?.uid])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape' && !deleteConfirmOpen) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, deleteConfirmOpen, onClose])

  if (!isOpen || !guide) return null

  const avgRating =
    reviews.length > 0
      ? Number(
          (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
        )
      : Number(guide.reviewsCount) > 0
        ? Number(guide.rating || 0)
        : 0

  const totalReviews = reviews.length

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      openLoginModal()
      return
    }
    if (selectedStar < 1 || selectedStar > 5) {
      toast.error('Please tap a star from 1 to 5.', 'Select a Rating')
      return
    }
    try {
      setSubmitting(true)
      const result = await submitGuideReview(guideId, user, {
        rating: selectedStar,
        comment,
      })
      setReviews(result.reviews)
      onRatingUpdated?.(result.rating, result.reviewsCount)
      toast.success(
        existingMine
          ? `Updated your rating for ${guide.name}.`
          : `Thanks for rating ${guide.name}!`,
        existingMine ? 'Rating Updated' : 'Rating Submitted'
      )
    } catch (err) {
      toast.error(err.message, 'Unable to Save Rating')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteMine = async () => {
    if (!user?.uid) return
    try {
      setDeleting(true)
      const result = await deleteGuideReview(guideId, user.uid)
      setReviews(result.reviews)
      setSelectedStar(0)
      setComment('')
      setDeleteConfirmOpen(false)
      onRatingUpdated?.(result.rating, result.reviewsCount)
      toast.info('Your rating has been removed.', 'Rating Removed')
    } catch (err) {
      toast.error(err.message, 'Delete Failed')
    } finally {
      setDeleting(false)
    }
  }

  const activeStar = hoverStar || selectedStar

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-reviews-title"
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={
                guide.photoURL ||
                guide.photoUrl ||
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300'
              }
              alt={guide.name}
              className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <h2
                id="guide-reviews-title"
                className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 truncate"
              >
                {guide.name}
              </h2>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                {totalReviews > 0 ? (
                  <>
                    <span className="font-mono font-bold text-forest-950 dark:text-slate-100">
                      {avgRating.toFixed(1)}
                    </span>
                    <span>
                      ({totalReviews} {totalReviews === 1 ? 'hiker rating' : 'hiker ratings'})
                    </span>
                  </>
                ) : (
                  <span>No hiker ratings yet</span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close ratings dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Rate Form */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            {!user ? (
              <div className="text-center py-2 space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Climbed with <strong>{guide.name}</strong>? Sign in to leave a verified hiker rating.
                </p>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    onClose()
                    openLoginModal()
                  }}
                >
                  Sign In to Rate
                </Button>
              </div>
            ) : isOwnGuide ? (
              <p className="text-xs text-center text-slate-500 dark:text-slate-400 py-1">
                You cannot rate your own Tour Guide profile.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {existingMine ? 'Your Rating' : 'Rate this Guide'}
                  </span>
                  {activeStar > 0 && (
                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                      {activeStar}/5 · {STAR_LABELS[activeStar]}
                    </span>
                  )}
                </div>

                {/* Interactive Star Buttons */}
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= activeStar
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setSelectedStar(star)}
                        onMouseEnter={() => setHoverStar(star)}
                        onMouseLeave={() => setHoverStar(0)}
                        className="p-1 rounded-lg hover:scale-110 transition-transform cursor-pointer"
                        aria-label={`Rate ${star} out of 5 stars`}
                      >
                        <Star
                          className={`h-7 w-7 transition-colors ${
                            filled
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>

                <textarea
                  rows={2}
                  maxLength={300}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your trail experience with this guide (optional)..."
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm"
                />

                <div className="flex items-center justify-between gap-2">
                  {existingMine ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteConfirmOpen(true)}
                      className="text-rose-600 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </Button>
                  ) : (
                    <span />
                  )}

                  <Button type="submit" size="sm" variant="primary" loading={submitting}>
                    <Send className="h-3.5 w-3.5" />
                    <span>{existingMine ? 'Update Rating' : 'Submit Rating'}</span>
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Hiker Reviews List */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-sunrise-500" />
              <span>Hiker Reviews ({totalReviews})</span>
            </h3>

            {loading ? (
              <div className="space-y-2.5">
                <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              </div>
            ) : reviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
                Be the first hiker to rate {guide.name}.
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <Link
                        to={`/hikers/${rev.uid}`}
                        onClick={onClose}
                        className="flex items-center gap-2 min-w-0 group/rev"
                      >
                        <img
                          src={
                            rev.userPhoto ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${rev.uid}`
                          }
                          alt={rev.userName}
                          className="w-7 h-7 rounded-full object-cover shrink-0 bg-slate-200 dark:bg-slate-800"
                        />
                        <span className="text-xs sm:text-sm font-semibold text-forest-950 dark:text-slate-100 group-hover/rev:text-sunrise-500 truncate">
                          {rev.userName || 'Hiker'}
                        </span>
                      </Link>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= Number(rev.rating || 0)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {rev.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => !deleting && setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteMine}
        title="Remove Your Rating"
        message={`Delete your rating and review for ${guide.name}?`}
        confirmLabel="Remove"
        variant="danger"
        loading={deleting}
      />
    </div>
  )
}
