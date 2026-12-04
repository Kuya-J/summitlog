import { useState, useEffect } from 'react'
import { X, Copy, Check, Share2, Award } from 'lucide-react'
import { FacebookIcon } from '../home/GuidesSection'
import { useToast } from '../../context/ToastContext'
import Button from '../ui/Button'

export default function ShareProfileModal({
  isOpen,
  onClose,
  uid,
  displayName,
  photoURL,
  totalKm = 0,
  highestElevation = 0,
  verifiedCount = 0,
  unlockedBadges = [],
}) {
  const toast = useToast()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen || !uid) return null

  const shareUrl = `${window.location.origin}/hikers/${uid}`
  const badgeSummary =
    unlockedBadges.length > 0
      ? ` · ${unlockedBadges.length} SummitLog ${unlockedBadges.length === 1 ? 'badge' : 'badges'}`
      : ''
  const shareText = `Check out ${displayName || 'my'} hiking profile on SummitLog! ${verifiedCount} verified climbs · ${Number(totalKm).toFixed(1)} km · ${Number(highestElevation).toLocaleString()} masl highest peak${badgeSummary}. Every Climb Has a Story.`

  const fbShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl
  )}&quote=${encodeURIComponent(shareText)}`

  const xShareHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success('Profile link copied to clipboard!', 'Link Copied')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Unable to copy link automatically. Please copy it manually.')
    }
  }

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `${displayName || 'Hiker'} on SummitLog`,
        text: shareText,
        url: shareUrl,
      })
    } catch {
      // User cancelled native share sheet
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-profile-title"
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <h2
            id="share-profile-title"
            className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 flex items-center gap-2"
          >
            <Share2 className="h-4 w-4 text-sunrise-500" />
            <span>Share Achievements</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close share dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Preview Card */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-forest-900 via-forest-800 to-slate-900 text-white shadow-lg">
            <div className="flex items-center gap-3.5 mb-4">
              <img
                src={photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`}
                alt={displayName}
                className="w-12 h-12 rounded-xl object-cover ring-2 ring-white/25 shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display font-bold text-base leading-tight truncate">
                  {displayName || 'Hiker'}
                </p>
                <p className="text-[11px] text-sunrise-300 italic mt-0.5">
                  SummitLog · “Every Climb Has a Story.”
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center py-2.5 px-2 rounded-xl bg-white/10 backdrop-blur-sm">
              <div>
                <div className="font-mono text-sm font-bold">{Number(totalKm).toFixed(1)} km</div>
                <div className="text-[10px] text-slate-300 uppercase">Distance</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold">
                  {Number(highestElevation).toLocaleString()}m
                </div>
                <div className="text-[10px] text-slate-300 uppercase">Peak</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold">{verifiedCount}</div>
                <div className="text-[10px] text-slate-300 uppercase">Climbs</div>
              </div>
            </div>

            {unlockedBadges.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {unlockedBadges.slice(0, 4).map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold text-white"
                  >
                    <Award className="h-2.5 w-2.5 text-amber-300" />
                    <span>{b.name}</span>
                  </span>
                ))}
                {unlockedBadges.length > 4 && (
                  <span className="text-[10px] text-slate-300 font-mono">
                    +{unlockedBadges.length - 4} more
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Social Share Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={fbShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm py-2.5 justify-center shadow-sm"
            >
              <FacebookIcon className="h-4 w-4 shrink-0" />
              <span>Facebook</span>
            </a>
            <a
              href={xShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs sm:text-sm py-2.5 justify-center shadow-sm"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>Share on X</span>
            </a>
          </div>

          {canNativeShare && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleNativeShare}
              className="w-full justify-center"
            >
              <Share2 className="h-4 w-4" />
              <span>More Share Options</span>
            </Button>
          )}

          {/* Direct Copy Link */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(e) => e.target.select()}
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300"
            />
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={handleCopy}
              className="shrink-0"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
