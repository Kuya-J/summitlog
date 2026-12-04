import { useState, useEffect } from 'react'
import { X, Copy, Check, Share2, Award, Download, MessageCircle, Send, ChevronDown } from 'lucide-react'
import { FacebookIcon } from '../home/GuidesSection'
import { useToast } from '../../context/ToastContext'
import Button from '../ui/Button'

function InstagramIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  )
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function generateAchievementCardBlob({
  displayName,
  totalMasl,
  highestElevation,
  verifiedCount,
  unlockedBadges,
}) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 600
    const ctx = canvas.getContext('2d')
    if (!ctx) return resolve(null)

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 1080, 600)
    bg.addColorStop(0, '#0b2920')
    bg.addColorStop(0.55, '#123d30')
    bg.addColorStop(1, '#0f172a')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1080, 600)

    // Subtle decorative glow
    const glow = ctx.createRadialGradient(900, 110, 20, 900, 110, 320)
    glow.addColorStop(0, 'rgba(249, 115, 22, 0.28)')
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1080, 600)

    // Brand header
    ctx.fillStyle = '#fb923c'
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif'
    ctx.fillText('SUMMITLOG', 64, 82)
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.font = 'italic 20px system-ui, -apple-system, sans-serif'
    ctx.fillText('“Every Climb Has a Story.”', 240, 82)

    // Hiker Name
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 54px system-ui, -apple-system, sans-serif'
    ctx.fillText(String(displayName || 'Hiker').slice(0, 28), 64, 172)

    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)'
    ctx.font = '500 22px system-ui, -apple-system, sans-serif'
    ctx.fillText('Verified Philippine Mountain Hiker', 64, 212)

    // 3 Stat Boxes
    const stats = [
      { label: 'TOTAL ELEVATION', value: `${Number(totalMasl || 0).toLocaleString()} masl` },
      { label: 'HIGHEST PEAK', value: `${Number(highestElevation || 0).toLocaleString()} masl` },
      { label: 'VERIFIED CLIMBS', value: `${Number(verifiedCount || 0)}` },
    ]
    stats.forEach((st, idx) => {
      const x = 64 + idx * 324
      const y = 264
      drawRoundedRect(ctx, x, y, 300, 132, 22)
      ctx.fillStyle = 'rgba(255,255,255,0.09)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.fillStyle = '#cbd5e1'
      ctx.font = '600 16px system-ui, -apple-system, sans-serif'
      ctx.fillText(st.label, x + 26, y + 44)

      ctx.fillStyle = idx === 0 ? '#fbbf24' : '#ffffff'
      ctx.font = 'bold 34px ui-monospace, SFMono-Regular, monospace'
      ctx.fillText(st.value, x + 26, y + 96)
    })

    // Badges strip
    if (unlockedBadges.length > 0) {
      let pillX = 64
      const pillY = 442
      ctx.font = '600 18px system-ui, -apple-system, sans-serif'
      unlockedBadges.slice(0, 4).forEach((b) => {
        const text = `★ ${b.name}`
        const width = ctx.measureText(text).width + 34
        if (pillX + width > 1016) return
        drawRoundedRect(ctx, pillX, pillY, width, 42, 21)
        ctx.fillStyle = 'rgba(251, 191, 36, 0.18)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)'
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.fillStyle = '#fef3c7'
        ctx.fillText(text, pillX + 17, pillY + 27)
        pillX += width + 14
      })
    }

    // Footer URL
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.font = '500 18px ui-monospace, SFMono-Regular, monospace'
    ctx.fillText('summitlogs.vercel.app', 64, 548)

    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}

export default function ShareProfileModal({
  isOpen,
  onClose,
  uid,
  displayName,
  photoURL,
  totalMasl = 0,
  highestElevation = 0,
  verifiedCount = 0,
  unlockedBadges = [],
}) {
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const [savingImage, setSavingImage] = useState(false)
  const [showMoreApps, setShowMoreApps] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen || !uid) return null

  const effectiveMasl = Number(totalMasl || highestElevation || 0)
  const shareUrl = `${window.location.origin}/hikers/${uid}`
  const badgeSummary =
    unlockedBadges.length > 0
      ? ` · ${unlockedBadges.length} SummitLog ${unlockedBadges.length === 1 ? 'sticker' : 'stickers'}`
      : ''
  const shareText = `Check out ${displayName || 'my'} hiking profile on SummitLog! ${verifiedCount} verified climbs · ${effectiveMasl.toLocaleString()} masl total elevation · ${Number(highestElevation).toLocaleString()} masl highest peak${badgeSummary}. Every Climb Has a Story.`

  const fbShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl
  )}&quote=${encodeURIComponent(shareText)}`

  const xShareHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`

  const telegramShareHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(shareText)}`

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

  const handleDownloadCard = async () => {
    try {
      setSavingImage(true)
      const blob = await generateAchievementCardBlob({
        displayName,
        totalMasl: effectiveMasl,
        highestElevation,
        verifiedCount,
        unlockedBadges,
      })
      if (!blob) {
        toast.error('Unable to generate card image.')
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `summitlog-${(displayName || 'hiker').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('Achievement card saved! Ready to post on Facebook, IG, or X.', 'Card Downloaded')
    } catch {
      toast.error('Failed to download card image.')
    } finally {
      setSavingImage(false)
    }
  }

  const handleInstagramShare = async () => {
    try {
      setSavingImage(true)
      const blob = await generateAchievementCardBlob({
        displayName,
        totalMasl: effectiveMasl,
        highestElevation,
        verifiedCount,
        unlockedBadges,
      })
      if (!blob) {
        toast.error('Unable to prepare card for Instagram.')
        return
      }
      const file = new File([blob], 'summitlog-card.png', { type: 'image/png' })
      if (canNativeShare && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${displayName || 'Hiker'} on SummitLog`,
          text: shareText,
          files: [file],
        })
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `summitlog-${(displayName || 'hiker').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success(
        'Card image saved! Open Instagram Stories or Feed to post it.',
        'Ready for Instagram'
      )
    } catch {
      // User cancelled share sheet
    } finally {
      setSavingImage(false)
    }
  }

  const handleNativeShare = async () => {
    if (!canNativeShare) {
      setShowMoreApps((prev) => !prev)
      return
    }
    try {
      const blob = await generateAchievementCardBlob({
        displayName,
        totalMasl: effectiveMasl,
        highestElevation,
        verifiedCount,
        unlockedBadges,
      })
      const file = blob ? new File([blob], 'summitlog-card.png', { type: 'image/png' }) : null
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${displayName || 'Hiker'} on SummitLog`,
          text: shareText,
          url: shareUrl,
          files: [file],
        })
      } else {
        await navigator.share({
          title: `${displayName || 'Hiker'} on SummitLog`,
          text: shareText,
          url: shareUrl,
        })
      }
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
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[92vh] flex flex-col overflow-hidden"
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

        <div className="p-6 space-y-4 overflow-y-auto">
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
                <div className="font-mono text-sm font-bold">
                  {effectiveMasl.toLocaleString()}m
                </div>
                <div className="text-[10px] text-slate-300 uppercase">Elevation</div>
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

          {/* Primary Social Share: Facebook & Instagram */}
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
            <button
              type="button"
              disabled={savingImage}
              onClick={handleInstagramShare}
              className="btn bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-95 text-white text-xs sm:text-sm py-2.5 justify-center shadow-sm cursor-pointer disabled:opacity-60"
            >
              <InstagramIcon className="h-4 w-4 shrink-0" />
              <span>Instagram</span>
            </button>
          </div>

          {/* More Apps Toggle / Drawer */}
          <div className="space-y-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowMoreApps((prev) => !prev)}
              className="w-full justify-center"
            >
              <Share2 className="h-4 w-4" />
              <span>More Apps</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showMoreApps ? 'rotate-180' : ''}`}
              />
            </Button>

            {showMoreApps && (
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                <a
                  href={xShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs py-2 justify-center"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>X (Twitter)</span>
                </a>
                <a
                  href={whatsappShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs py-2 justify-center"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={telegramShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn bg-[#229ED9] hover:bg-[#1B8BC2] text-white text-xs py-2 justify-center"
                >
                  <Send className="h-3.5 w-3.5 shrink-0" />
                  <span>Telegram</span>
                </a>
                <button
                  type="button"
                  disabled={savingImage}
                  onClick={handleDownloadCard}
                  className="btn bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-forest-950 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs py-2 justify-center cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span>Save Card</span>
                </button>
                {canNativeShare && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="col-span-2 btn bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-forest-950 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs py-2 justify-center cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Device Share Sheet</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Direct Copy Link */}
          <div className="flex items-center gap-2 pt-1">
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
