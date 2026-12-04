import { useState, useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  Plus,
  Crown,
  ShieldCheck,
  Mountain,
  ArrowUpRight,
  ArrowLeft,
  Calendar,
  ExternalLink,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Award,
  Share2,
  Search,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useUserHikes } from '../hooks/useUserHikes'
import { useMountains } from '../hooks/useMountains'
import {
  getUser,
  hasAnySuperAdmin,
  submitGuideVerificationRequest,
  normalizeRole,
} from '../lib/firestore'
import { getHikerBadges } from '../lib/badges'
import { safeExternalUrl } from '../lib/constants'
import RoleBadge from '../components/ui/RoleBadge'
import Button from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import LogClimbModal from '../components/hikes/LogClimbModal'
import ShareProfileModal from '../components/profile/ShareProfileModal'

const STATUS_META = {
  approved: {
    label: 'Verified',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  pending: {
    label: 'Pending Review',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    Icon: Clock,
  },
  rejected: {
    label: 'Declined',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    Icon: AlertCircle,
  },
}

export default function Profile() {
  const { uid: routeUid } = useParams()
  const {
    user,
    role,
    guideApplication,
    isSuperAdmin,
    isTourGuide,
    setMyRole,
    refreshUser,
    openLoginModal,
  } = useAuth()
  const toast = useToast()

  const isOwnProfile = !routeUid || (user?.uid && routeUid === user.uid)
  const targetUid = isOwnProfile ? user?.uid : routeUid

  const [publicUser, setPublicUser] = useState(null)
  const [profileLoading, setProfileLoading] = useState(!isOwnProfile)
  const { hikes, loading: hikesLoading } = useUserHikes(targetUid, {
    approvedOnly: !isOwnProfile && !isSuperAdmin,
  })
  const { mountains } = useMountains()

  const [climbModalOpen, setClimbModalOpen] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [activeSticker, setActiveSticker] = useState(null)
  const [canClaimSuperAdmin, setCanClaimSuperAdmin] = useState(false)
  const [roleUpdating, setRoleUpdating] = useState(false)
  const [hikeFilter, setHikeFilter] = useState('all')

  // Tour Guide verification request state for signed-in Hikers
  const [showGuideApply, setShowGuideApply] = useState(false)
  const [fbUrl, setFbUrl] = useState('')
  const [selectedGuideMountains, setSelectedGuideMountains] = useState([])
  const [guideMountainSearch, setGuideMountainSearch] = useState('')
  const [applySubmitting, setApplySubmitting] = useState(false)

  const toggleGuideMountain = (name) => {
    setSelectedGuideMountains((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    )
  }

  // Fetch another hiker's public profile when visiting /hikers/:uid
  useEffect(() => {
    if (isOwnProfile) {
      setPublicUser(null)
      setProfileLoading(false)
      return
    }
    let mounted = true
    setProfileLoading(true)
    getUser(routeUid)
      .then((doc) => {
        if (mounted) setPublicUser(doc || null)
      })
      .catch(() => {
        if (mounted) setPublicUser(null)
      })
      .finally(() => {
        if (mounted) setProfileLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [isOwnProfile, routeUid])

  useEffect(() => {
    if (!isOwnProfile) return
    let mounted = true
    hasAnySuperAdmin()
      .then((exists) => {
        if (mounted) setCanClaimSuperAdmin(!exists)
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [isOwnProfile, role])

  if (isOwnProfile && isSuperAdmin) {
    return <Navigate to="/admin" replace />
  }

  if (isOwnProfile && !user) {
    return (
      <section className="py-20 bg-slate-50 dark:bg-slate-950 flex-1">
        <div className="section-container max-w-lg text-center card p-10">
          <h1 className="section-title mb-3">Profile</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Please sign in to view your profile.
          </p>
          <Button variant="primary" onClick={openLoginModal}>
            Sign In
          </Button>
        </div>
      </section>
    )
  }

  if (!isOwnProfile && profileLoading) {
    return (
      <div className="flex-1 bg-slate-50/70 dark:bg-slate-950 py-10 lg:py-12">
        <div className="section-container max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 card p-6 space-y-4">
            <Skeleton variant="title" />
            <Skeleton variant="text" />
            <Skeleton variant="text" />
          </div>
          <div className="lg:col-span-8 card p-6 space-y-4">
            <Skeleton variant="title" />
            <Skeleton variant="text" />
          </div>
        </div>
      </div>
    )
  }

  const profileData = isOwnProfile ? user : publicUser

  if (!profileData) {
    return (
      <section className="py-20 bg-slate-50 dark:bg-slate-950 flex-1">
        <div className="section-container max-w-lg text-center card p-10">
          <h1 className="section-title mb-3">Hiker Not Found</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            This hiker profile could not be found.
          </p>
          <Link to="/leaderboard" className="btn btn-primary">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Leaderboard</span>
          </Link>
        </div>
      </section>
    )
  }

  const profileRole = isOwnProfile ? role : normalizeRole(profileData.role)
  const approvedHikes = hikes.filter((h) => h.status === 'approved')
  const pendingHikes = hikes.filter((h) => (h.status || 'pending') === 'pending')
  const rejectedHikes = hikes.filter((h) => h.status === 'rejected')

  const totalKm = Number(profileData.totalKm || 0)
  const highestElevation = Number(profileData.highestElevation || 0)
  const verifiedCount = Number(profileData.hikesCount || approvedHikes.length || 0)
  const uniqueMountainsCount = new Set(
    approvedHikes.map((h) => h.mountainId || h.mountainName).filter(Boolean)
  ).size

  const topPeakMasl = mountains.reduce(
    (max, m) => Math.max(max, Number(m.elevation) || 0),
    2954
  )

  const badges = getHikerBadges({
    totalKm,
    highestElevation,
    verifiedCount,
    uniqueMountainsCount,
    topPeakMasl,
    role: profileRole,
    customBadges: profileData.badges || [],
  })
  const unlockedBadges = badges.filter((b) => b.unlocked)
  const specialUnlockedBadges = unlockedBadges.filter((b) => b.isSpecial)
  const hikeUnlockedBadges = unlockedBadges.filter((b) => !b.isSpecial)

  // Public visitors only see verified climbs; account owner can filter all statuses
  const visibleHikes = isOwnProfile
    ? hikeFilter === 'all'
      ? hikes
      : hikes.filter((h) => (h.status || 'pending') === hikeFilter)
    : approvedHikes

  const filterTabs = [
    { id: 'all', label: 'All', count: hikes.length },
    { id: 'approved', label: 'Verified', count: approvedHikes.length },
    { id: 'pending', label: 'Pending', count: pendingHikes.length },
    { id: 'rejected', label: 'Declined', count: rejectedHikes.length },
  ]

  const handleClaimOwner = async () => {
    try {
      setRoleUpdating(true)
      await setMyRole('superadmin')
      toast.success(
        'Superadmin role activated! You now have full dashboard access.',
        'Superadmin Active'
      )
    } catch (err) {
      toast.error(err.message)
    } finally {
      setRoleUpdating(false)
    }
  }

  const handleGuideApply = async (e) => {
    e.preventDefault()
    if (selectedGuideMountains.length === 0) {
      toast.error('Please search and select at least one mountain.', 'Select Mountain')
      return
    }
    try {
      setApplySubmitting(true)
      await submitGuideVerificationRequest({
        email: user.email,
        name: user.displayName,
        facebookUrl: fbUrl,
        mountain: selectedGuideMountains.join(', '),
      })
      await refreshUser()
      setShowGuideApply(false)
      setFbUrl('')
      setSelectedGuideMountains([])
      setGuideMountainSearch('')
      toast.success(
        'Request sent! The Superadmin will verify your email and Facebook page.',
        'Guide Request Sent'
      )
    } catch (err) {
      toast.error(err.message, 'Request Failed')
    } finally {
      setApplySubmitting(false)
    }
  }

  return (
    <div className="flex-1 bg-slate-50/70 dark:bg-slate-950 py-10 lg:py-12">
      <div className="section-container max-w-6xl space-y-5">
        {!isOwnProfile && (
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-sunrise-600 dark:hover:text-sunrise-400 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Leaderboard</span>
          </Link>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Identity, Badges & Account Role */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {/* Profile Identity + Collectible Sticker Badges Card */}
            <div className="card p-6">
              <div className="flex items-center gap-4">
                <img
                  src={
                    profileData.photoURL ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${targetUid}`
                  }
                  alt={profileData.displayName}
                  className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover ring-2 ring-slate-200 dark:ring-slate-700 bg-slate-100 dark:bg-slate-800 shadow-sm shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <h1 className="font-display text-xl sm:text-2xl font-bold text-forest-950 dark:text-slate-50 leading-tight truncate">
                        {profileData.displayName || 'Hiker'}
                      </h1>
                      <RoleBadge role={profileRole} size="xs" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShareModalOpen(true)}
                      title="Share profile & achievements"
                      aria-label="Share profile & achievements"
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sunrise-500/15 text-slate-600 dark:text-slate-300 hover:text-sunrise-600 dark:hover:text-sunrise-400 transition-colors shrink-0 cursor-pointer"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                  {isOwnProfile && profileData.email && (
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                      {profileData.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Collectible Sticker Badges Section (Earned Only) */}
              <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Award className="h-3.5 w-3.5 text-sunrise-500" />
                    <span>Achievement Stickers</span>
                  </span>
                  {unlockedBadges.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-sunrise-500/10 text-xs font-mono font-semibold text-sunrise-600 dark:text-sunrise-400">
                      {unlockedBadges.length}
                    </span>
                  )}
                </div>

                {unlockedBadges.length === 0 ? (
                  <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800 text-center">
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isOwnProfile
                        ? 'No badges unlocked yet. Log verified climbs or support SummitLog to earn badges.'
                        : 'No badges unlocked yet.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {/* Exclusive Awarded Collectibles — Rare Obsidian & Gold Foil */}
                    {specialUnlockedBadges.length > 0 && (
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
                          <span>Special Collectibles</span>
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {specialUnlockedBadges.map((badge) => {
                            const BadgeIcon = badge.icon
                            return (
                              <button
                                key={badge.id}
                                type="button"
                                onClick={() => setActiveSticker(badge)}
                                title={`${badge.name} — ${badge.requirement}`}
                                className="group/rare relative p-[1.5px] rounded-xl bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 shadow-[0_4px_14px_-4px_rgba(245,158,11,0.45)] hover:shadow-[0_6px_20px_-4px_rgba(245,158,11,0.65)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-amber-400"
                              >
                                <span className="collectible-rare flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-[10.5px] bg-gradient-to-br from-slate-900 via-slate-950 to-forest-950 text-white">
                                  <span
                                    className={`w-6 h-6 rounded-lg bg-gradient-to-br ${badge.gradient} text-white flex items-center justify-center shrink-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)] ring-1 ring-amber-200/40`}
                                  >
                                    <BadgeIcon className="h-3.5 w-3.5 drop-shadow-xs" aria-hidden="true" />
                                  </span>
                                  <span className="flex flex-col items-start text-left leading-none">
                                    <span className="font-heading text-xs font-bold tracking-tight bg-gradient-to-r from-amber-100 via-white to-amber-200 bg-clip-text text-transparent whitespace-nowrap">
                                      {badge.name}
                                    </span>
                                    <span className="text-[9px] font-medium tracking-wide text-amber-200/75 mt-0.5">
                                      {badge.requirement}
                                    </span>
                                  </span>
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Climb Achievements (Hike-Only) */}
                    {hikeUnlockedBadges.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Climb Achievements
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {hikeUnlockedBadges.map((badge) => {
                            const BadgeIcon = badge.icon
                            const isCrownPeak = badge.id === 'highest-peak-conqueror'
                            return (
                              <button
                                key={badge.id}
                                type="button"
                                onClick={() => setActiveSticker(badge)}
                                title={`${badge.name} — ${badge.requirement}`}
                                className={`inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full transition-all duration-150 cursor-pointer active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-sunrise-500/40 ${
                                  isCrownPeak
                                    ? 'bg-forest-950 dark:bg-slate-800 border border-amber-400/70 text-white shadow-sm'
                                    : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 shadow-xs hover:shadow-sm'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-full bg-gradient-to-br ${badge.gradient} text-white flex items-center justify-center shrink-0 shadow-xs ring-1 ring-black/5`}
                                >
                                  <BadgeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                                <span
                                  className={`font-heading text-xs font-semibold whitespace-nowrap ${
                                    isCrownPeak
                                      ? 'text-amber-200'
                                      : 'text-forest-950 dark:text-slate-100'
                                  }`}
                                >
                                  {badge.name}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Role Shortcuts for Owner Only */}
              {isOwnProfile && (isTourGuide || isSuperAdmin) && (
                <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
                  {isTourGuide && (
                    <Link
                      to="/guide-studio"
                      className="w-full btn bg-emerald-600 hover:bg-emerald-500 text-white justify-center text-sm"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>My Guide Showcase</span>
                    </Link>
                  )}

                  {isSuperAdmin && (
                    <Link
                      to="/admin"
                      className="w-full btn bg-amber-500 hover:bg-amber-600 text-white justify-center text-sm"
                    >
                      <Crown className="h-4 w-4" />
                      <span>Admin Dashboard</span>
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Owner Bootstrap Card (only when viewing own profile and no Superadmin exists) */}
            {isOwnProfile && canClaimSuperAdmin && !isSuperAdmin && (
              <div className="card p-5 bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Crown className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-amber-950 dark:text-amber-200">
                      Claim Superadmin Access
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-300/90 mt-0.5 leading-relaxed">
                      No Superadmin is assigned yet. Activate owner controls to manage peaks, climb proofs, and tour guides.
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  loading={roleUpdating}
                  onClick={handleClaimOwner}
                  className="w-full justify-center"
                >
                  <Crown className="h-4 w-4" />
                  <span>Activate Superadmin</span>
                </Button>
              </div>
            )}

            {/* Confirmed Tour Guide Card (owner only) */}
            {isOwnProfile && isTourGuide && (
              <div className="card p-5 bg-gradient-to-br from-emerald-900 to-forest-900 text-white space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
                  <h2 className="font-heading text-sm font-bold">Verified Tour Guide</h2>
                </div>
                <p className="text-xs text-emerald-100/85 leading-relaxed">
                  Your guide identity is confirmed. Manage your public card and Facebook contact link anytime.
                </p>
                <Link
                  to="/guide-studio"
                  className="w-full btn bg-white text-forest-950 hover:bg-emerald-50 justify-center text-xs py-2 font-semibold"
                >
                  <span>Edit My Guide Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            {/* Hiker -> Tour Guide Verification Card (owner only) */}
            {isOwnProfile && !isSuperAdmin && !isTourGuide && (
              <div className="card p-5 space-y-3">
                {guideApplication?.status === 'pending' ? (
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-heading text-sm font-bold text-forest-950 dark:text-slate-100">
                        Guide Verification Pending
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        Reviewing your Facebook link for <strong className="break-all">{user.email}</strong>. Access unlocks automatically once approved.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="font-heading text-sm font-bold text-forest-950 dark:text-slate-100">
                          Accredited Local Guide?
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Link your Facebook page so our admin can verify your Tour Guide profile.
                        </p>
                      </div>
                    </div>

                    {!showGuideApply ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowGuideApply(true)}
                        className="w-full justify-center"
                      >
                        Request Guide Verification
                      </Button>
                    ) : (
                      <form
                        onSubmit={handleGuideApply}
                        className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5"
                      >
                        <input
                          type="url"
                          required
                          value={fbUrl}
                          onChange={(e) => setFbUrl(e.target.value)}
                          placeholder="https://www.facebook.com/your.page"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                        />

                        <div className="space-y-2">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Mountains You Guide
                          </span>

                          {/* Selected mountain tags */}
                          {selectedGuideMountains.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {selectedGuideMountains.map((name) => (
                                <span
                                  key={name}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold shadow-sm"
                                >
                                  <span>{name}</span>
                                  <button
                                    type="button"
                                    onClick={() => toggleGuideMountain(name)}
                                    aria-label={`Remove ${name}`}
                                    className="hover:text-emerald-200 cursor-pointer"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Search-only mountain picker */}
                          <div className="relative">
                            <Search
                              className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none"
                              aria-hidden="true"
                            />
                            <input
                              type="text"
                              value={guideMountainSearch}
                              onChange={(e) => setGuideMountainSearch(e.target.value)}
                              placeholder="Search mountain to add..."
                              className="w-full pl-8 pr-7 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                            />
                            {guideMountainSearch && (
                              <button
                                type="button"
                                onClick={() => setGuideMountainSearch('')}
                                aria-label="Clear mountain search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          {guideMountainSearch.trim() && (() => {
                            const q = guideMountainSearch.trim().toLowerCase()
                            const matches = mountains
                              .filter((m) =>
                                `${m.name || ''} ${m.province || ''} ${m.region || ''}`
                                  .toLowerCase()
                                  .includes(q)
                              )
                              .slice(0, 6)

                            return (
                              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-sm">
                                {matches.length === 0 ? (
                                  <p className="px-3 py-2 text-[11px] text-slate-500 dark:text-slate-400">
                                    No matching mountain found.
                                  </p>
                                ) : (
                                  matches.map((m) => {
                                    const active = selectedGuideMountains.includes(m.name)
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => {
                                          toggleGuideMountain(m.name)
                                          setGuideMountainSearch('')
                                        }}
                                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                          active
                                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                                        }`}
                                      >
                                        <span className="truncate">{m.name}</span>
                                        <span className="text-[10px] text-slate-400 shrink-0">
                                          {active ? 'Added' : m.province || m.region || ''}
                                        </span>
                                      </button>
                                    )
                                  })
                                )}
                              </div>
                            )
                          })()}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowGuideApply(false)
                              setGuideMountainSearch('')
                            }}
                            className="flex-1 justify-center"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            size="sm"
                            variant="primary"
                            loading={applySubmitting}
                            className="flex-1 justify-center"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>Submit</span>
                          </Button>
                        </div>
                      </form>
                    )}
                  </>
                )}
              </div>
            )}
          </aside>

          {/* Right Column: Stats Overview & Organized Climb History */}
          <main className="lg:col-span-8 space-y-6">
            {/* Verified Stats Strip */}
            <div className="grid grid-cols-2 gap-4">
              <StatTile
                icon={Mountain}
                label="Highest Peak"
                value={`${highestElevation.toLocaleString()} masl`}
                accent="text-forest-600 dark:text-emerald-400 bg-forest-500/10 dark:bg-emerald-500/15"
              />
              <StatTile
                icon={Calendar}
                label="Verified Climbs"
                value={`${verifiedCount}`}
                accent="text-sky-600 dark:text-sky-400 bg-sky-500/10"
              />
            </div>

            {/* Climb History Panel */}
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50">
                    {isOwnProfile ? 'My Climbs' : 'Verified Climbs'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {isOwnProfile ? hikes.length : approvedHikes.length}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {isOwnProfile && hikes.length > 0 && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setClimbModalOpen(true)}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Log Climb</span>
                    </Button>
                  )}
                  <Link
                    to="/leaderboard"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sunrise-600 dark:text-sunrise-400 hover:underline"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    <span>Leaderboard</span>
                  </Link>
                </div>
              </div>

              {/* Filter Tabs (owner only) */}
              {isOwnProfile && hikes.length > 0 && (
                <div className="px-6 py-3 bg-slate-50/70 dark:bg-slate-900/50 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  {filterTabs.map((tab) => {
                    const active = hikeFilter === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setHikeFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-forest-900 text-white dark:bg-sunrise-500 dark:text-white shadow-sm'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`font-mono text-[11px] ${
                            active ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Climb List / States */}
              {hikesLoading ? (
                <div className="p-6 space-y-3">
                  <Skeleton variant="text" />
                  <Skeleton variant="text" />
                  <Skeleton variant="text" />
                </div>
              ) : isOwnProfile && hikes.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-sunrise-500/10 text-sunrise-500 flex items-center justify-center mx-auto mb-3">
                    <Mountain className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-forest-950 dark:text-slate-100 mb-1">
                    No climbs logged yet
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto mb-5">
                    Submit your ascent with a proof link (Facebook post, Strava, or summit photo) to appear on the leaderboard.
                  </p>
                  <Button variant="primary" size="sm" onClick={() => setClimbModalOpen(true)}>
                    <Plus className="h-4 w-4" />
                    <span>Log First Climb</span>
                  </Button>
                </div>
              ) : visibleHikes.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {isOwnProfile ? 'No climbs in this category.' : 'No verified climbs logged yet.'}
                </div>
              ) : (
                <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {visibleHikes.map((hike) => {
                    const st = hike.status || 'pending'
                    const meta = STATUS_META[st] || STATUS_META.pending
                    const StatusIcon = meta.Icon
                    return (
                      <div
                        key={hike.id}
                        className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={hike.mountainId ? `/mountains/${hike.mountainId}` : '/mountains'}
                              className="font-heading font-bold text-forest-950 dark:text-slate-100 hover:text-sunrise-600 dark:hover:text-sunrise-400 transition-colors truncate"
                            >
                              {hike.mountainName}
                            </Link>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${meta.badgeClass}`}
                            >
                              <StatusIcon className="h-3 w-3" />
                              <span>{meta.label}</span>
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span>{hike.date}</span>
                            {hike.trailName && <span>· {hike.trailName}</span>}
                            {safeExternalUrl(hike.proofUrl) && (
                              <a
                                href={safeExternalUrl(hike.proofUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-sunrise-600 dark:text-sunrise-400 hover:underline"
                              >
                                <span>Proof</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm font-mono font-semibold shrink-0">
                          <span className="text-sunrise-600 dark:text-sunrise-400">
                            {Number(hike.maxElevation || 0).toLocaleString()} masl
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {isOwnProfile && (
        <LogClimbModal isOpen={climbModalOpen} onClose={() => setClimbModalOpen(false)} />
      )}

      <ShareProfileModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        uid={targetUid}
        displayName={profileData.displayName}
        photoURL={profileData.photoURL}
        totalMasl={Number((profileData.totalMasl ?? highestElevation) || 0)}
        highestElevation={highestElevation}
        verifiedCount={verifiedCount}
        unlockedBadges={unlockedBadges}
      />

      {/* Interactive Sticker Inspect Popup */}
      {activeSticker && (() => {
        const ActiveIcon = activeSticker.icon
        return (
          <div
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveSticker(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeSticker.name} sticker details`}
          >
            <div
              className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-xs w-full p-6 text-center space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveSticker(null)}
                aria-label="Close sticker preview"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pt-2 flex justify-center">
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${activeSticker.gradient} text-white shadow-lg flex items-center justify-center ring-4 ring-slate-100 dark:ring-slate-800`}
                >
                  <ActiveIcon className="h-7 w-7 text-white" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-mono font-semibold">
                  {activeSticker.requirement}
                </span>
                <h3 className="font-display text-lg font-bold text-forest-950 dark:text-slate-50">
                  {activeSticker.name}
                </h3>
                {activeSticker.description && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {activeSticker.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

function StatTile({ icon: Icon, label, value, accent }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
          {label}
        </div>
        <div className="text-xl sm:text-2xl font-mono font-bold text-forest-950 dark:text-slate-50 mt-0.5 truncate">
          {value}
        </div>
      </div>
    </div>
  )
}
