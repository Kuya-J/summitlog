import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  Check,
  X,
  Trash2,
  Users,
  Mountain,
  Trophy,
  RefreshCw,
  Plus,
  ExternalLink,
  MailCheck,
  AlertTriangle,
  BarChart3,
  ArrowLeft,
  LogOut,
  Sun,
  Moon,
  MapPin,
  Clock,
  Pencil,
  Image as ImageIcon,
  ImageOff,
  Download,
  LayoutDashboard,
  ArrowRight,
  Award,
  Coffee,
  Search,
} from 'lucide-react'
import { FacebookIcon } from '../components/home/GuidesSection'
import {
  getAllGuideApplicationsForAdmin,
  reviewGuideEmailApplication,
  deleteGuideApplication,
  getAllGuidesForAdmin,
  reviewGuideShowcase,
  deleteGuide,
  getAllUsers,
  updateUserRole,
  updateUserBadges,
  getAllHikesForAdmin,
  reviewClimbAsSuperAdmin,
  deleteHikeAsAdmin,
  recalculateLeaderboard,
  getLeaderboard,
  createMountain,
  updateMountain,
  deleteMountain,
  getSponsors,
  createSponsor,
  updateSponsor,
  deleteSponsor,
} from '../lib/firestore'
import { useMountains } from '../hooks/useMountains'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { safeExternalUrl } from '../lib/constants'
import { SPECIAL_COLLECTIBLE_BADGES } from '../lib/badges'
import { PHILIPPINE_MOUNTAINS } from '../data/philippineMountains'
import RoleBadge from '../components/ui/RoleBadge'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'

const TABS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'climbs', label: 'Climb Proofs', icon: Trophy },
  { id: 'guide-emails', label: 'Guide Emails', icon: MailCheck },
  { id: 'guides', label: 'Guide Cards', icon: ShieldCheck },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'mountains', label: 'Mountains', icon: Mountain },
  { id: 'leaderboard', label: 'Leaderboard', icon: BarChart3 },
  { id: 'sponsors', label: 'Sponsors', icon: Coffee },
]

const REGION_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'luzon', label: 'Luzon' },
  { id: 'visayas', label: 'Visayas' },
  { id: 'mindanao', label: 'Mindanao' },
]

function getMountainRegion(mountain) {
  const direct = String(mountain?.region || '').trim().toLowerCase()
  if (direct === 'luzon' || direct === 'visayas' || direct === 'mindanao') return direct
  const loc = String(mountain?.location || '').toLowerCase()
  if (
    /(davao|bukidnon|cotabato|misamis|zamboanga|lanao|surigao|agusan|sarangani|camiguin|sultan kudarat|maguindanao|basilan|sulu|tawi-tawi|mindanao|kidapawan|cagayan de oro|general santos|butuan|iligan)/.test(
      loc
    )
  ) {
    return 'mindanao'
  }
  if (
    /(cebu|negros|bohol|leyte|samar|panay|iloilo|antique|aklan|capiz|biliran|siquijor|guimaras|visayas|bacolod|tacloban|dumaguete|ormoc)/.test(
      loc
    )
  ) {
    return 'visayas'
  }
  if (
    /(benguet|batangas|rizal|zambales|laguna|mountain province|ifugao|albay|quezon|bulacan|tarlac|cavite|bataan|nueva vizcaya|nueva ecija|ilocos|kalinga|apayao|cagayan|pampanga|mindoro|palawan|pangasinan|la union|abra|aurora|bicol|camarines|sorsogon|catanduanes|masbate|marinduque|romblon|luzon|baguio|tagaytay|manila)/.test(
      loc
    )
  ) {
    return 'luzon'
  }
  return ''
}

function StatusPill({ status, approvedLabel = 'Approved' }) {
  const st = status || 'pending'
  const styles =
    st === 'approved'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
      : st === 'rejected'
        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'

  return (
    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase ${styles}`}>
      {st === 'approved' ? approvedLabel : st}
    </span>
  )
}

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'))
  const [guideApps, setGuideApps] = useState([])
  const [guides, setGuides] = useState([])
  const [users, setUsers] = useState([])
  const [hikes, setHikes] = useState([])
  const [sponsors, setSponsors] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const { mountains } = useMountains()

  const [preEmail, setPreEmail] = useState('')
  const [preName, setPreName] = useState('')
  const [preFbUrl, setPreFbUrl] = useState('')

  const [mountainModalOpen, setMountainModalOpen] = useState(false)
  const [editingMountainId, setEditingMountainId] = useState(null)
  const [previewImageMountain, setPreviewImageMountain] = useState(null)
  const [badgeUserTarget, setBadgeUserTarget] = useState(null)
  const [selectedUserBadges, setSelectedUserBadges] = useState([])
  const [sponsorModalOpen, setSponsorModalOpen] = useState(false)
  const [editingSponsorId, setEditingSponsorId] = useState(null)
  const [sponsorUid, setSponsorUid] = useState('')
  const [sponsorName, setSponsorName] = useState('')
  const [sponsorPhoto, setSponsorPhoto] = useState('')
  const [sponsorAmount, setSponsorAmount] = useState('')
  const [sponsorDate, setSponsorDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [sponsorUserSearch, setSponsorUserSearch] = useState('')
  const [mtnName, setMtnName] = useState('')
  const [mtnLocation, setMtnLocation] = useState('')
  const [mtnRegion, setMtnRegion] = useState('luzon')
  const [mtnRegionFilter, setMtnRegionFilter] = useState('all')
  const [mtnElevation, setMtnElevation] = useState('')
  const [mtnDifficulty, setMtnDifficulty] = useState('moderate')
  const [mtnCover, setMtnCover] = useState('')
  const [mtnMapLocation, setMtnMapLocation] = useState('')
  const [mtnDesc, setMtnDesc] = useState('')

  const resetMountainForm = () => {
    setMountainModalOpen(false)
    setEditingMountainId(null)
    setMtnName('')
    setMtnLocation('')
    setMtnRegion('luzon')
    setMtnElevation('')
    setMtnDifficulty('moderate')
    setMtnCover('')
    setMtnMapLocation('')
    setMtnDesc('')
  }

  const openNewMountainModal = () => {
    resetMountainForm()
    setMountainModalOpen(true)
  }

  const startEditMountain = (m) => {
    setEditingMountainId(m.id)
    setMtnName(m.name || '')
    setMtnLocation(m.location || '')
    setMtnRegion(getMountainRegion(m) || 'luzon')
    setMtnElevation(m.elevation ? String(m.elevation) : '')
    setMtnDifficulty(m.difficulty || 'moderate')
    setMtnCover(m.coverImage || '')
    setMtnMapLocation(m.mapLocation || '')
    setMtnDesc(m.description || '')
    setMountainModalOpen(true)
  }

  const [leaderboardRows, setLeaderboardRows] = useState([])
  const [leaderboardMountainId, setLeaderboardMountainId] = useState('all')
  const [leaderboardMetric, setLeaderboardMetric] = useState('totalMasl')
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)
  const [confirmConfig, setConfirmConfig] = useState(null)
  const [confirmBusy, setConfirmBusy] = useState(false)

  const requestConfirm = (config) => {
    setConfirmConfig(config)
  }

  const executeConfirmedAction = async () => {
    if (!confirmConfig?.onConfirm) return
    try {
      setConfirmBusy(true)
      await confirmConfig.onConfirm()
      setConfirmConfig(null)
    } finally {
      setConfirmBusy(false)
    }
  }

  const loadAllAdminData = useCallback(async () => {
    try {
      setLoading(true)
      const [appList, gList, uList, hList, sList] = await Promise.all([
        getAllGuideApplicationsForAdmin(),
        getAllGuidesForAdmin(),
        getAllUsers(),
        getAllHikesForAdmin(),
        getSponsors().catch(() => []),
      ])
      setGuideApps(appList || [])
      setGuides(gList || [])
      setUsers(uList || [])
      setHikes(hList || [])
      setSponsors(sList || [])
    } catch (err) {
      toast.error(err.message, 'Failed to Load Data')
    } finally {
      setLoading(false)
    }
  }, [toast])

  const resetSponsorForm = () => {
    setSponsorModalOpen(false)
    setEditingSponsorId(null)
    setSponsorUid('')
    setSponsorName('')
    setSponsorPhoto('')
    setSponsorAmount('')
    setSponsorDate(new Date().toISOString().slice(0, 10))
    setSponsorUserSearch('')
  }

  const openAddSponsorModal = () => {
    resetSponsorForm()
    setSponsorModalOpen(true)
  }

  const openEditSponsorModal = (s) => {
    setEditingSponsorId(s.fromBadgeOnly ? null : s.id)
    setSponsorUid(s.uid || '')
    setSponsorName(s.name || '')
    setSponsorPhoto(s.photoURL || '')
    setSponsorAmount(Number(s.amount) > 0 ? String(s.amount) : '')
    setSponsorDate(s.date || new Date().toISOString().slice(0, 10))
    setSponsorUserSearch('')
    setSponsorModalOpen(true)
  }

  const handleSaveSponsor = async (e) => {
    e.preventDefault()
    if (!sponsorName.trim()) {
      toast.error('Please enter a sponsor name or pick a user.', 'Sponsor Name Required')
      return
    }
    const numericAmount = Number(sponsorAmount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      toast.error('Please enter a valid sponsorship amount.', 'Amount Required')
      return
    }
    try {
      setBusyId(editingSponsorId || 'save-sponsor')
      const payload = {
        uid: sponsorUid,
        name: sponsorName.trim(),
        photoURL: sponsorPhoto.trim(),
        amount: numericAmount,
        date: sponsorDate || new Date().toISOString().slice(0, 10),
      }
      if (editingSponsorId) {
        await updateSponsor(editingSponsorId, payload)
        toast.success(`Updated sponsor "${payload.name}".`, 'Sponsor Updated')
      } else {
        await createSponsor(payload)
        toast.success(
          sponsorUid
            ? `Added "${payload.name}" and awarded Coffee Sponsor sticker!`
            : `Added "${payload.name}" to Sponsors showcase!`,
          'Sponsor Added'
        )
      }
      resetSponsorForm()
      await loadAllAdminData()
    } catch (err) {
      toast.error(err.message, 'Save Failed')
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteSponsor = (s) => {
    requestConfirm({
      title: 'Remove Sponsor',
      message: s.uid
        ? `Remove "${s.name}" from Sponsors and revoke their Coffee Sponsor sticker?`
        : `Remove "${s.name}" from the public Sponsors showcase?`,
      confirmLabel: 'Remove',
      variant: 'danger',
      onConfirm: async () => {
        try {
          setBusyId(s.id)
          if (!s.fromBadgeOnly) {
            await deleteSponsor(s.id)
          }
          if (s.uid) {
            const targetUser = users.find((u) => (u.uid || u.id) === s.uid)
            const prevBadges = Array.isArray(targetUser?.badges) ? targetUser.badges : []
            if (prevBadges.includes('coffee-sponsor')) {
              await updateUserBadges(
                s.uid,
                prevBadges.filter((b) => b !== 'coffee-sponsor')
              )
            }
          }
          toast.info(`Removed "${s.name}" from Sponsors.`, 'Sponsor Removed')
          await loadAllAdminData()
        } catch (err) {
          toast.error(err.message)
        } finally {
          setBusyId(null)
        }
      },
    })
  }

  useEffect(() => {
    loadAllAdminData()
  }, [loadAllAdminData])

  const loadLeaderboard = useCallback(async () => {
    try {
      setLeaderboardLoading(true)
      const rows = await getLeaderboard(leaderboardMountainId, leaderboardMetric, 50)
      setLeaderboardRows(rows || [])
    } catch (err) {
      toast.error(err.message, 'Leaderboard Error')
    } finally {
      setLeaderboardLoading(false)
    }
  }, [leaderboardMountainId, leaderboardMetric, toast])

  useEffect(() => {
    loadLeaderboard()
  }, [loadLeaderboard])

  const pendingHikesCount = hikes.filter((h) => (h.status || 'pending') === 'pending').length
  const pendingEmailCount = guideApps.filter((a) => a.status === 'pending').length
  const pendingGuidesCount = guides.filter((g) => g.status === 'pending').length
  const manageableUsers = users.filter(
    (u) => (u.uid || u.id) !== user?.uid && u.role !== 'superadmin'
  )
  const filteredAdminMountains =
    mtnRegionFilter === 'all'
      ? mountains
      : mountains.filter((m) => getMountainRegion(m) === mtnRegionFilter)

  const ROLE_LABELS = {
    hiker: 'Hiker',
    tourguide: 'Tour Guide',
    superadmin: 'Superadmin',
  }

  const badgeCounts = {
    climbs: pendingHikesCount,
    'guide-emails': pendingEmailCount,
    guides: pendingGuidesCount,
  }

  const handleClimbDecision = async (hike, decision) => {
    try {
      setBusyId(hike.id)
      await reviewClimbAsSuperAdmin(hike, decision)
      if (decision === 'approved') {
        toast.success(`Verified ${hike.userName} (${hike.mountainName}) on the Leaderboard.`, 'Climb Verified')
      } else {
        toast.info(`Rejected ${hike.userName}'s climb log.`, 'Climb Rejected')
      }
      await loadAllAdminData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteHike = async (hike) => {
    try {
      setBusyId(hike.id)
      await deleteHikeAsAdmin(hike.id, hike.uid, hike.mountainId)
      toast.success('Climb log removed and leaderboard synced.', 'Deleted')
      await loadAllAdminData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleGuideEmailDecision = async (email, decision, extra = {}) => {
    try {
      setBusyId(email)
      await reviewGuideEmailApplication(email, decision, extra)
      if (decision === 'approved') {
        toast.success(`Confirmed ${email} as Tour Guide.`, 'Email Confirmed')
      } else {
        toast.info(`Declined verification for ${email}.`, 'Declined')
      }
      await loadAllAdminData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handlePreApproveEmail = (e) => {
    e.preventDefault()
    if (!preEmail.trim()) return
    const targetEmail = preEmail.trim()
    requestConfirm({
      title: 'Confirm Tour Guide Email',
      message: `Grant Tour Guide access to ${targetEmail} when they sign in with Google?`,
      confirmLabel: 'Confirm Email',
      variant: 'primary',
      onConfirm: async () => {
        await handleGuideEmailDecision(targetEmail, 'approved', {
          name: preName,
          facebookUrl: preFbUrl,
        })
        setPreEmail('')
        setPreName('')
        setPreFbUrl('')
      },
    })
  }

  const handleGuideShowcaseDecision = async (guideId, decision) => {
    try {
      setBusyId(guideId)
      await reviewGuideShowcase(guideId, decision)
      if (decision === 'approved') {
        toast.success('Tour Guide card is now live on the Home page.', 'Published')
      } else {
        toast.info('Tour Guide card hidden from Home page.', 'Updated')
      }
      await loadAllAdminData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleRoleChange = async (uid, nextRole) => {
    try {
      setBusyId(uid)
      await updateUserRole(uid, nextRole)
      toast.success(`User role updated to ${nextRole}.`, 'Role Updated')
      await loadAllAdminData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const openBadgeManager = (u) => {
    setBadgeUserTarget(u)
    setSelectedUserBadges(Array.isArray(u.badges) ? [...u.badges] : [])
  }

  const toggleSpecialBadge = (badgeId) => {
    setSelectedUserBadges((prev) =>
      prev.includes(badgeId) ? prev.filter((id) => id !== badgeId) : [...prev, badgeId]
    )
  }

  const handleSaveUserBadges = () => {
    if (!badgeUserTarget) return
    const targetUid = badgeUserTarget.uid || badgeUserTarget.id
    const targetName = badgeUserTarget.displayName || badgeUserTarget.email
    requestConfirm({
      title: 'Update Collectible Stickers',
      message: `Save collectible sticker badges for ${targetName}?`,
      confirmLabel: 'Save Stickers',
      variant: 'primary',
      onConfirm: async () => {
        try {
          setBusyId(targetUid)
          await updateUserBadges(targetUid, selectedUserBadges)
          setBadgeUserTarget(null)
          toast.success(`Updated collectible stickers for ${targetName}!`, 'Stickers Saved')
          await loadAllAdminData()
        } catch (err) {
          toast.error(err.message)
        } finally {
          setBusyId(null)
        }
      },
    })
  }

  const handleAddMountain = (e) => {
    e.preventDefault()
    if (!mtnName.trim()) return
    const nameToPublish = mtnName.trim()
    const isEditing = Boolean(editingMountainId)
    requestConfirm({
      title: isEditing ? 'Update Mountain' : 'Publish Mountain',
      message: isEditing
        ? `Save updated details for ${nameToPublish} (${mtnElevation} masl)?`
        : `Add ${nameToPublish} (${mtnElevation} masl) to the public directory?`,
      confirmLabel: isEditing ? 'Save Changes' : 'Publish Mountain',
      variant: 'primary',
      onConfirm: async () => {
        try {
          setBusyId(isEditing ? editingMountainId : 'new-mountain')
          const payload = {
            name: nameToPublish,
            location: mtnLocation.trim(),
            region: mtnRegion,
            elevation: Number(mtnElevation) || 0,
            difficulty: mtnDifficulty,
            coverImage: mtnCover.trim(),
            mapLocation: mtnMapLocation.trim(),
            description: mtnDesc.trim(),
          }
          if (isEditing) {
            await updateMountain(editingMountainId, payload)
            toast.success(`${nameToPublish} updated successfully!`, 'Mountain Updated')
          } else {
            await createMountain(payload)
            toast.success(`${nameToPublish} added to the mountains directory!`, 'Mountain Added')
          }
          resetMountainForm()
        } catch (err) {
          toast.error(err.message)
        } finally {
          setBusyId(null)
        }
      },
    })
  }

  const handleImportPhilippineMountains = () => {
    const existingIds = new Set(mountains.map((m) => m.id))
    const missing = PHILIPPINE_MOUNTAINS.filter((m) => !existingIds.has(m.id))
    if (missing.length === 0) {
      toast.info(
        `All ${PHILIPPINE_MOUNTAINS.length} Philippine mountains are already in your database.`,
        'Up to Date'
      )
      return
    }
    requestConfirm({
      title: 'Import Philippine Mountains',
      message: `Add ${missing.length} accurate Philippine mountains across Luzon, Visayas, and Mindanao to your database? Existing mountains will not be overwritten.`,
      confirmLabel: `Import ${missing.length} Mountains`,
      variant: 'primary',
      onConfirm: async () => {
        try {
          setBusyId('import-mountains')
          await Promise.all(missing.map((m) => createMountain(m)))
          toast.success(
            `Imported ${missing.length} mountains across Luzon, Visayas, and Mindanao!`,
            'Mountains Imported'
          )
        } catch (err) {
          toast.error(err.message, 'Import Failed')
        } finally {
          setBusyId(null)
        }
      },
    })
  }

  const toggleTheme = () => {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('darkMode', JSON.stringify(next))
  }

  const handleSignOut = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex-1 flex flex-col lg:flex-row bg-slate-50/70 dark:bg-slate-950">
      {/* Mobile Admin Header */}
      <div className="lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src="/favicon.svg" alt="SummitLog" className="w-7 h-7 rounded-lg object-contain shrink-0" />
            <span className="font-heading font-bold text-sm text-forest-950 dark:text-slate-50">
              Admin
            </span>
            <RoleBadge role="superadmin" size="xs" />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="p-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            const count = badgeCounts[tab.id] || 0
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-forest-900 dark:bg-sunrise-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {count > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Auto-Collapse / Hover-Expand Desktop Sidebar */}
      <aside className="group/sidebar hidden lg:flex w-[72px] hover:w-60 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col sticky top-0 h-screen overflow-hidden transition-[width] duration-200 ease-out will-change-[width]">
        <div className="h-[69px] px-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 shrink-0">
          <Link to="/" className="flex items-center gap-3 shrink-0" title="SummitLog Home">
            <img
              src="/favicon.svg"
              alt="SummitLog"
              className="w-8 h-8 min-w-8 min-h-8 rounded-lg object-contain shrink-0"
            />
            <div className="opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150 whitespace-nowrap">
              <div className="font-display font-bold text-base text-forest-950 dark:text-slate-50 leading-tight">
                Summit<span className="text-sunrise-500">Log</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[100px]">
                {user?.displayName || 'Admin'}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="ml-auto p-2 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto overflow-x-hidden">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            const count = badgeCounts[tab.id] || 0
            return (
              <button
                key={tab.id}
                type="button"
                title={tab.label}
                onClick={() => setActiveTab(tab.id)}
                className={`relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-forest-900 dark:bg-sunrise-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="relative flex items-center justify-center w-5 h-5 shrink-0">
                    <Icon className="h-4 w-4" />
                    {count > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900 group-hover/sidebar:opacity-0 transition-opacity duration-150" />
                    )}
                  </span>
                  <span className="whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
                    {tab.label}
                  </span>
                </span>
                {count > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150 ${
                      active ? 'bg-amber-400 text-forest-950' : 'bg-amber-500 text-white'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="px-3 py-3 border-t border-slate-200 dark:border-slate-800 space-y-1 shrink-0">
          <button
            type="button"
            title="Refresh"
            onClick={loadAllAdminData}
            disabled={loading}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="flex items-center justify-center w-5 h-5 shrink-0">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </span>
            <span className="whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
              Refresh
            </span>
          </button>
          <Link
            to="/"
            title="Back to Site"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center justify-center w-5 h-5 shrink-0">
              <ArrowLeft className="h-4 w-4" />
            </span>
            <span className="whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
              Back to Site
            </span>
          </Link>
          <button
            type="button"
            title="Logout"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <span className="flex items-center justify-center w-5 h-5 shrink-0">
              <LogOut className="h-4 w-4" />
            </span>
            <span className="whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 py-5 lg:py-6 px-4 sm:px-6 lg:px-8 transition-all duration-200">
        <div className="w-full space-y-5">
          {/* Compact Top Bar: Active Tab Title + Clickable Queue Chips */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-forest-950 dark:text-slate-50">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('climbs')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:border-sunrise-400 cursor-pointer"
              >
                <span className="text-slate-500 dark:text-slate-400">Pending Climbs</span>
                <span className="text-sunrise-600 dark:text-sunrise-400 font-bold">{pendingHikesCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('guide-emails')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:border-emerald-400 cursor-pointer"
              >
                <span className="text-slate-500 dark:text-slate-400">Pending Emails</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{pendingEmailCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('guides')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:border-amber-400 cursor-pointer"
              >
                <span className="text-slate-500 dark:text-slate-400">Pending Guides</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">{pendingGuidesCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:border-sky-400 cursor-pointer"
              >
                <span className="text-slate-500 dark:text-slate-400">Members</span>
                <span className="text-sky-600 dark:text-sky-400 font-bold">{manageableUsers.length}</span>
              </button>
            </div>
          </div>

          {/* TAB 0: DASHBOARD OVERVIEW */}
          {activeTab === 'overview' && (() => {
            const verifiedHikesCount = hikes.filter((h) => h.status === 'approved').length
            const liveGuidesCount = guides.filter((g) => (g.status || 'approved') === 'approved').length
            const tourGuideMembersCount = manageableUsers.filter((u) => u.role === 'tourguide').length
            const hikerMembersCount = manageableUsers.length - tourGuideMembersCount
            const luzonCount = mountains.filter((m) => getMountainRegion(m) === 'luzon').length
            const visayasCount = mountains.filter((m) => getMountainRegion(m) === 'visayas').length
            const mindanaoCount = mountains.filter((m) => getMountainRegion(m) === 'mindanao').length
            const missingImageCount = mountains.filter((m) => !m.coverImage?.trim()).length
            const totalMtns = Math.max(mountains.length, 1)

            return (
              <div className="space-y-5">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('mountains')}
                    className="card p-5 text-left hover:border-emerald-400/70 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Mountains
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <Mountain className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="font-mono text-3xl font-bold text-forest-950 dark:text-slate-50">
                      {mountains.length}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      L: {luzonCount} · V: {visayasCount} · M: {mindanaoCount}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('users')}
                    className="card p-5 text-left hover:border-sky-400/70 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Members
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                        <Users className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="font-mono text-3xl font-bold text-forest-950 dark:text-slate-50">
                      {manageableUsers.length}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {hikerMembersCount} hikers · {tourGuideMembersCount} tour guides
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('climbs')}
                    className="card p-5 text-left hover:border-sunrise-400/70 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Climb Logs
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400 flex items-center justify-center">
                        <Trophy className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="font-mono text-3xl font-bold text-forest-950 dark:text-slate-50">
                      {hikes.length}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {verifiedHikesCount} verified · {pendingHikesCount} pending
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('guides')}
                    className="card p-5 text-left hover:border-amber-400/70 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Guide Cards
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="font-mono text-3xl font-bold text-forest-950 dark:text-slate-50">
                      {liveGuidesCount}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Live on Home · {pendingGuidesCount} pending
                    </p>
                  </button>
                </div>

                {/* Action Queue + Regional Breakdown & Top Climbers */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Pending Action Queue */}
                  <div className="lg:col-span-6 card overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <h2 className="font-heading text-sm font-bold text-forest-950 dark:text-slate-50">
                        Needs Attention
                      </h2>
                      <span className="text-xs font-mono text-slate-400">
                        {pendingHikesCount + pendingEmailCount + pendingGuidesCount} pending
                      </span>
                    </div>
                    <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      {[
                        {
                          label: 'Climb Proofs to Verify',
                          count: pendingHikesCount,
                          tab: 'climbs',
                          badgeClass: 'bg-sunrise-500/15 text-sunrise-600 dark:text-sunrise-400',
                        },
                        {
                          label: 'Tour Guide Email Requests',
                          count: pendingEmailCount,
                          tab: 'guide-emails',
                          badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                        },
                        {
                          label: 'Guide Showcase Cards Pending',
                          count: pendingGuidesCount,
                          tab: 'guides',
                          badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                        },
                        {
                          label: 'Mountains Missing Cover Photo',
                          count: missingImageCount,
                          tab: 'mountains',
                          badgeClass: 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
                        },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setActiveTab(item.tab)}
                          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer text-left"
                        >
                          <span className="text-sm font-medium text-forest-950 dark:text-slate-100">
                            {item.label}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${item.badgeClass}`}
                            >
                              {item.count}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Regional Coverage + Top Climbers */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="card p-5 space-y-3.5">
                      <div className="flex items-center justify-between">
                        <h2 className="font-heading text-sm font-bold text-forest-950 dark:text-slate-50">
                          Mountains by Region
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('mountains')}
                          className="text-xs font-semibold text-sunrise-600 dark:text-sunrise-400 hover:underline cursor-pointer"
                        >
                          Manage →
                        </button>
                      </div>
                      <div className="space-y-3">
                        {[
                          { label: 'Luzon', count: luzonCount, barClass: 'bg-emerald-500', id: 'luzon' },
                          { label: 'Visayas', count: visayasCount, barClass: 'bg-sky-500', id: 'visayas' },
                          { label: 'Mindanao', count: mindanaoCount, barClass: 'bg-sunrise-500', id: 'mindanao' },
                        ].map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              setMtnRegionFilter(r.id)
                              setActiveTab('mountains')
                            }}
                            className="w-full text-left group cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-semibold text-slate-700 dark:text-slate-200 group-hover:text-sunrise-500 transition-colors">
                                {r.label}
                              </span>
                              <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                                {r.count} peaks
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${r.barClass}`}
                                style={{ width: `${Math.round((r.count / totalMtns) * 100)}%` }}
                              />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="card p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="font-heading text-sm font-bold text-forest-950 dark:text-slate-50">
                          Top Climbers
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('leaderboard')}
                          className="text-xs font-semibold text-sunrise-600 dark:text-sunrise-400 hover:underline cursor-pointer"
                        >
                          Full Board →
                        </button>
                      </div>
                      {leaderboardRows.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          No verified climbs ranked yet.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {leaderboardRows.slice(0, 3).map((row) => (
                            <div
                              key={row.uid || row.id}
                              className="flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono font-bold text-slate-400 w-5">
                                  #{row.rank}
                                </span>
                                <span className="font-semibold text-forest-950 dark:text-slate-100 truncate">
                                  {row.userName || row.displayName || 'Hiker'}
                                </span>
                                <RoleBadge role={row.userRole || row.role || 'hiker'} size="xs" />
                              </div>
                              <span className="font-mono font-bold text-sunrise-600 dark:text-sunrise-400 shrink-0">
                                {Number(row.totalKm || 0).toFixed(1)} km
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })()}

          {/* TAB 1: CLIMB PROOFS */}
          {activeTab === 'climbs' && (
            <div className="card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <span className="text-sm font-semibold text-forest-950 dark:text-slate-100">
                  {hikes.length} Total Logs
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    requestConfirm({
                      title: 'Sync Leaderboard',
                      message: 'Recalculate all leaderboard rankings from verified climbs?',
                      confirmLabel: 'Sync Now',
                      variant: 'primary',
                      onConfirm: async () => {
                        setBusyId('recalc')
                        await recalculateLeaderboard('all')
                        setBusyId(null)
                        toast.success('Leaderboard recalculated from verified climbs.', 'Synced')
                      },
                    })
                  }
                  loading={busyId === 'recalc'}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Sync Leaderboard</span>
                </Button>
              </div>

              {hikes.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">No climb logs yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Climber</th>
                        <th className="py-3 px-4">Mountain</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Stats</th>
                        <th className="py-3 px-4">Proof</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 text-sm">
                      {hikes.map((hike) => {
                        const st = hike.status || 'pending'
                        const pace =
                          hike.avgPaceKmh ||
                          (hike.durationHours
                            ? Number((hike.distanceKm / hike.durationHours).toFixed(1))
                            : 0)

                        return (
                          <tr
                            key={hike.id}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-forest-950 dark:text-slate-100">
                                  {hike.userName || 'Climber'}
                                </span>
                                <RoleBadge role={hike.userRole} size="xs" />
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-sunrise-600 dark:text-sunrise-400">
                                {hike.mountainName}
                              </div>
                              {hike.trailName && (
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  {hike.trailName}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-slate-600 dark:text-slate-300">
                              {hike.date}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="text-xs font-mono font-semibold text-forest-950 dark:text-slate-200">
                                {hike.distanceKm} km · {hike.maxElevation} masl
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {hike.durationHours && (
                                  <span>
                                    {hike.durationHours} hrs ({pace} km/h)
                                  </span>
                                )}
                                {pace > 6 && (
                                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                                    <AlertTriangle className="h-3 w-3" />
                                    <span>Fast pace</span>
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {safeExternalUrl(hike.proofUrl) ? (
                                <a
                                  href={safeExternalUrl(hike.proofUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sunrise-500/10 text-xs font-semibold text-sunrise-600 dark:text-sunrise-400 hover:bg-sunrise-500/20 transition-colors"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  <span>View</span>
                                </a>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusPill status={st} approvedLabel="Verified" />
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {st !== 'approved' && (
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    loading={busyId === hike.id}
                                    onClick={() =>
                                      requestConfirm({
                                        title: 'Verify Climb',
                                        message: `Approve ${hike.userName || 'this climber'}'s ${hike.mountainName} climb (${hike.distanceKm} km) and add it to the Leaderboard?`,
                                        confirmLabel: 'Verify Climb',
                                        variant: 'primary',
                                        onConfirm: () => handleClimbDecision(hike, 'approved'),
                                      })
                                    }
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Verify</span>
                                  </Button>
                                )}
                                {st !== 'rejected' && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={busyId === hike.id}
                                    onClick={() =>
                                      requestConfirm({
                                        title: 'Reject Climb',
                                        message: `Reject ${hike.userName || 'this climber'}'s ${hike.mountainName} climb log? It will be removed from rankings.`,
                                        confirmLabel: 'Reject',
                                        variant: 'danger',
                                        onConfirm: () => handleClimbDecision(hike, 'rejected'),
                                      })
                                    }
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    <span>Reject</span>
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={busyId === hike.id}
                                  onClick={() =>
                                    requestConfirm({
                                      title: 'Delete Climb Log',
                                      message: `Permanently delete ${hike.userName || 'this climber'}'s ${hike.mountainName} log? This cannot be undone.`,
                                      confirmLabel: 'Delete',
                                      variant: 'danger',
                                      onConfirm: () => handleDeleteHike(hike),
                                    })
                                  }
                                  aria-label="Delete climb"
                                >
                                  <Trash2 className="h-4 w-4 text-rose-500" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: GUIDE EMAILS */}
          {activeTab === 'guide-emails' && (
            <div className="space-y-4">
              <form onSubmit={handlePreApproveEmail} className="card p-4 sm:p-5">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                  <input
                    type="email"
                    required
                    value={preEmail}
                    onChange={(e) => setPreEmail(e.target.value)}
                    placeholder="Pre-approve guide@gmail.com"
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                  <input
                    type="text"
                    value={preName}
                    onChange={(e) => setPreName(e.target.value)}
                    placeholder="Guide Name"
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                  <input
                    type="url"
                    value={preFbUrl}
                    onChange={(e) => setPreFbUrl(e.target.value)}
                    placeholder="Facebook URL"
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                  <Button type="submit" variant="primary" size="sm" className="justify-center">
                    <Check className="h-3.5 w-3.5" />
                    <span>Pre-Approve Email</span>
                  </Button>
                </div>
              </form>

              <div className="card overflow-hidden">
                {guideApps.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No Tour Guide email requests yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {guideApps.map((app) => {
                      const st = app.status || 'pending'
                      return (
                        <div
                          key={app.id}
                          className="px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sm text-forest-950 dark:text-slate-100">
                                {app.name || 'Applicant'}
                              </span>
                              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                {app.email}
                              </span>
                              <StatusPill status={st} approvedLabel="Confirmed" />
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                              {app.mountain && <span>{app.mountain}</span>}
                              {safeExternalUrl(app.facebookUrl, { allowBareDomain: true }) && (
                                <a
                                  href={safeExternalUrl(app.facebookUrl, { allowBareDomain: true })}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-sunrise-600 dark:text-sunrise-400 hover:underline"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  <span>Facebook</span>
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {st !== 'approved' && (
                              <Button
                                size="sm"
                                variant="primary"
                                loading={busyId === app.email}
                                onClick={() =>
                                  requestConfirm({
                                    title: 'Confirm Tour Guide Email',
                                    message: `Confirm ${app.email} matches ${app.name || 'this guide'}'s Facebook account and grant Tour Guide access?`,
                                    confirmLabel: 'Confirm',
                                    variant: 'primary',
                                    onConfirm: () => handleGuideEmailDecision(app.email, 'approved'),
                                  })
                                }
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>Confirm</span>
                              </Button>
                            )}
                            {st !== 'rejected' && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={busyId === app.email}
                                onClick={() =>
                                  requestConfirm({
                                    title: 'Decline Guide Verification',
                                    message: `Decline Tour Guide verification for ${app.email}?`,
                                    confirmLabel: 'Decline',
                                    variant: 'danger',
                                    onConfirm: () => handleGuideEmailDecision(app.email, 'rejected'),
                                  })
                                }
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>Decline</span>
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={busyId === app.email}
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete Guide Request',
                                  message: `Permanently delete verification request for ${app.email}?`,
                                  confirmLabel: 'Delete',
                                  variant: 'danger',
                                  onConfirm: () =>
                                    deleteGuideApplication(app.email).then(() => {
                                      toast.success(`Deleted request for ${app.email}.`, 'Deleted')
                                      return loadAllAdminData()
                                    }),
                                })
                              }
                              aria-label="Delete application"
                            >
                              <Trash2 className="h-4 w-4 text-rose-500" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: GUIDE SHOWCASE CARDS */}
          {activeTab === 'guides' && (
            <>
              {guides.length === 0 ? (
                <div className="card p-10 text-center text-sm text-slate-500">
                  No Tour Guide cards submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {guides.map((guide) => {
                    const st = guide.status || 'approved'
                    const avatarSrc =
                      guide.photoURL ||
                      guide.photoUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${guide.id}`
                    const fbHref = safeExternalUrl(guide.facebookUrl, { allowBareDomain: true })
                    const specialties = Array.isArray(guide.specialties) ? guide.specialties : []

                    return (
                      <article
                        key={guide.id}
                        className="card overflow-hidden flex flex-col h-full"
                      >
                        <div className="relative h-44 bg-slate-900 overflow-hidden">
                          <img
                            src={avatarSrc}
                            alt={guide.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/20" />
                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center rounded-full bg-white/95 dark:bg-slate-950/90 px-1 py-0.5 shadow-sm">
                              <StatusPill status={st} approvedLabel="Live on Home" />
                            </span>
                          </div>
                          <div className="absolute bottom-3 left-4 right-4">
                            <h3 className="font-heading text-lg font-bold text-white truncate">
                              {guide.name}
                            </h3>
                          </div>
                        </div>

                        <div className="p-4 flex flex-col flex-1 gap-3">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            {guide.mountain && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-sunrise-500 shrink-0" />
                                <span className="truncate">{guide.mountain}</span>
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-forest-500 shrink-0" />
                              <span>{guide.experience || 1} yrs exp</span>
                            </span>
                          </div>

                          {guide.bio && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                              {guide.bio}
                            </p>
                          )}

                          {specialties.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {specialties.slice(0, 3).map((spec) => (
                                <span
                                  key={spec}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                                >
                                  {spec}
                                </span>
                              ))}
                            </div>
                          )}

                          {fbHref && (
                            <a
                              href={fbHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-xl bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] dark:text-sky-400 text-xs font-semibold transition-colors"
                            >
                              <FacebookIcon className="h-3.5 w-3.5 shrink-0" />
                              <span>View Facebook Page</span>
                            </a>
                          )}

                          <div className="mt-auto pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2">
                            {st !== 'approved' && (
                              <Button
                                size="sm"
                                variant="primary"
                                className="flex-1 justify-center"
                                loading={busyId === guide.id}
                                onClick={() =>
                                  requestConfirm({
                                    title: 'Publish Guide Card',
                                    message: `Publish ${guide.name}'s card to the Home page and Guides directory?`,
                                    confirmLabel: 'Publish',
                                    variant: 'primary',
                                    onConfirm: () =>
                                      handleGuideShowcaseDecision(guide.id, 'approved'),
                                  })
                                }
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>Publish</span>
                              </Button>
                            )}
                            {st !== 'rejected' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 justify-center"
                                disabled={busyId === guide.id}
                                onClick={() =>
                                  requestConfirm({
                                    title: st === 'approved' ? 'Hide Guide Card' : 'Reject Guide Card',
                                    message:
                                      st === 'approved'
                                        ? `Hide ${guide.name}'s card from the Home page?`
                                        : `Reject ${guide.name}'s guide showcase submission?`,
                                    confirmLabel: st === 'approved' ? 'Hide' : 'Reject',
                                    variant: 'danger',
                                    onConfirm: () =>
                                      handleGuideShowcaseDecision(guide.id, 'rejected'),
                                  })
                                }
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>{st === 'approved' ? 'Hide' : 'Reject'}</span>
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={busyId === guide.id}
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete Guide Showcase',
                                  message: `Permanently delete ${guide.name}'s guide card? This cannot be undone.`,
                                  confirmLabel: 'Delete',
                                  variant: 'danger',
                                  onConfirm: () =>
                                    deleteGuide(guide.id).then(() => {
                                      toast.success(`Deleted ${guide.name}'s guide card.`, 'Deleted')
                                      return loadAllAdminData()
                                    }),
                                })
                              }
                              aria-label="Delete guide"
                              className="shrink-0"
                            >
                              <Trash2 className="h-4 w-4 text-rose-500" />
                            </Button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </>
          )}

          {/* TAB 4: USERS & ROLES */}
          {activeTab === 'users' && (
            <div className="card overflow-hidden">
              {manageableUsers.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">No members registered yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Member</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Stats</th>
                        <th className="py-3 px-4">Stickers</th>
                        <th className="py-3 px-4 text-right">Change Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 text-sm">
                      {manageableUsers.map((u) => {
                        const targetUid = u.uid || u.id
                        return (
                          <tr
                            key={targetUid}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <Link
                                to={`/hikers/${targetUid}`}
                                className="flex items-center gap-3 group/user"
                              >
                                <img
                                  src={
                                    u.photoURL ||
                                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${targetUid}`
                                  }
                                  alt={u.displayName}
                                  className="w-9 h-9 rounded-full object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                                />
                                <span className="font-semibold text-forest-950 dark:text-slate-100 group-hover/user:text-sunrise-500 transition-colors">
                                  {u.displayName || 'Hiker'}
                                </span>
                              </Link>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-slate-500 dark:text-slate-400">
                              {u.email || '—'}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <RoleBadge role={u.role} size="xs" />
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-sunrise-600 dark:text-sunrise-400">
                                {Number(u.totalKm || 0).toFixed(1)} km
                              </span>
                              <span className="text-slate-400"> · </span>
                              <span>{u.hikesCount || 0} climbs</span>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openBadgeManager(u)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Award className="h-3.5 w-3.5" />
                                <span>
                                  {Array.isArray(u.badges) && u.badges.length > 0
                                    ? `${u.badges.length} Awarded`
                                    : 'Award'}
                                </span>
                              </button>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-right">
                              <select
                                value={u.role || 'hiker'}
                                disabled={busyId === targetUid}
                                onChange={(e) => {
                                  const nextRole = e.target.value
                                  const currentRole = u.role || 'hiker'
                                  if (nextRole === currentRole) return
                                  requestConfirm({
                                    title: 'Confirm Role Change',
                                    message: `Change ${u.displayName || u.email}'s role from ${ROLE_LABELS[currentRole] || currentRole} to ${ROLE_LABELS[nextRole] || nextRole}?`,
                                    confirmLabel: 'Confirm Change',
                                    variant: 'primary',
                                    onConfirm: () => handleRoleChange(targetUid, nextRole),
                                  })
                                }}
                                aria-label={`Role for ${u.displayName}`}
                                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-forest-950 dark:text-slate-100"
                              >
                                <option value="hiker">Hiker</option>
                                <option value="tourguide">Tour Guide</option>
                              </select>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: MOUNTAINS */}
          {activeTab === 'mountains' && (
            <div className="card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {REGION_OPTIONS.map((reg) => {
                    const active = mtnRegionFilter === reg.id
                    const count =
                      reg.id === 'all'
                        ? mountains.length
                        : mountains.filter((m) => getMountainRegion(m) === reg.id).length
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => setMtnRegionFilter(reg.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-forest-900 dark:bg-sunrise-500 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span>{reg.label}</span>
                        <span
                          className={`font-mono text-[11px] ${
                            active ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleImportPhilippineMountains}
                    loading={busyId === 'import-mountains'}
                  >
                    <Download className="h-4 w-4" />
                    <span>Import PH Mountains</span>
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={openNewMountainModal}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Mountain</span>
                  </Button>
                </div>
              </div>

              {filteredAdminMountains.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500 space-y-3">
                  <p>
                    {mountains.length === 0
                      ? 'No mountains added yet.'
                      : `No mountains in ${REGION_OPTIONS.find((r) => r.id === mtnRegionFilter)?.label || 'this region'}.`}
                  </p>
                  {mountains.length === 0 && (
                    <Button type="button" variant="primary" size="sm" onClick={openNewMountainModal}>
                      <Plus className="h-4 w-4" />
                      <span>Add First Mountain</span>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Mountain</th>
                        <th className="py-3 px-4">Region</th>
                        <th className="py-3 px-4">Stats</th>
                        <th className="py-3 px-4 text-center">Image</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 text-sm">
                      {filteredAdminMountains.map((m) => {
                        const regionTag = getMountainRegion(m)
                        const isBeingEdited = editingMountainId === m.id && mountainModalOpen
                        return (
                          <tr
                            key={m.id}
                            className={`transition-colors ${
                              isBeingEdited
                                ? 'bg-sunrise-500/5'
                                : 'hover:bg-slate-50/70 dark:hover:bg-slate-900/40'
                            }`}
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-forest-950 dark:text-slate-100">
                                {m.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {m.location}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {regionTag ? (
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                  {regionTag}
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="text-xs font-mono font-semibold text-forest-950 dark:text-slate-200">
                                {m.elevation} masl
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 capitalize">
                                {m.difficulty}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              {m.coverImage ? (
                                <button
                                  type="button"
                                  onClick={() => setPreviewImageMountain(m)}
                                  title="View cover image"
                                  aria-label={`View cover image for ${m.name}`}
                                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-sunrise-500/10 hover:bg-sunrise-500/20 text-sunrise-600 dark:text-sunrise-400 transition-colors cursor-pointer"
                                >
                                  <ImageIcon className="h-4 w-4" />
                                </button>
                              ) : (
                                <span
                                  title="No image uploaded"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-[11px] font-medium text-slate-400 dark:text-slate-500"
                                >
                                  <ImageOff className="h-3.5 w-3.5" />
                                  <span>No image</span>
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => startEditMountain(m)}
                                  aria-label={`Edit ${m.name}`}
                                  title={`Edit ${m.name}`}
                                >
                                  <Pencil className="h-4 w-4 text-slate-500 hover:text-sunrise-500" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    requestConfirm({
                                      title: 'Delete Mountain',
                                      message: `Permanently delete ${m.name} from the directory? This cannot be undone.`,
                                      confirmLabel: 'Delete Mountain',
                                      variant: 'danger',
                                      onConfirm: () =>
                                        deleteMountain(m.id).then(() => {
                                          if (editingMountainId === m.id) resetMountainForm()
                                          toast.success(`${m.name} removed from directory.`, 'Mountain Deleted')
                                          return loadAllAdminData()
                                        }),
                                    })
                                  }
                                  aria-label={`Delete ${m.name}`}
                                >
                                  <Trash2 className="h-4 w-4 text-rose-500" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: LEADERBOARD */}
          {activeTab === 'leaderboard' && (
            <div className="card overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-wrap items-center gap-3">
                <select
                  value={leaderboardMountainId}
                  onChange={(e) => setLeaderboardMountainId(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="all">All Mountains</option>
                  {mountains.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>

                <select
                  value={leaderboardMetric}
                  onChange={(e) => setLeaderboardMetric(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="totalMasl">Total Elevation (Unique Peaks masl)</option>
                  <option value="highestElevation">Highest Single Peak (masl)</option>
                  <option value="hikesCount">Verified Climbs</option>
                </select>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={loadLeaderboard}
                  loading={leaderboardLoading}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh</span>
                </Button>
              </div>

              {leaderboardRows.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No leaderboard entries yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {leaderboardRows.map((row) => (
                    <div
                      key={row.uid || row.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-heading font-bold shrink-0 ${
                            row.rank === 1
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                              : row.rank === 2
                                ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                : row.rank === 3
                                  ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300'
                                  : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          #{row.rank}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-forest-950 dark:text-slate-100 truncate">
                              {row.userName || row.displayName || 'Hiker'}
                            </span>
                            <RoleBadge role={row.userRole || row.role || 'hiker'} size="xs" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {row.hikesCount ?? 0} climbs · {Number(row.totalKm || 0).toFixed(1)} km ·{' '}
                            {Number(row.highestElevation || 0).toLocaleString()} masl
                          </p>
                        </div>
                      </div>

                      <span className="font-heading text-base font-bold text-sunrise-600 dark:text-sunrise-400 shrink-0">
                        {leaderboardMetric === 'totalMasl'
                          ? `${Number((row.totalMasl ?? row.highestElevation) || 0).toLocaleString()} masl`
                          : leaderboardMetric === 'highestElevation'
                            ? `${Number(row.highestElevation || 0).toLocaleString()} masl`
                            : `${row.hikesCount ?? 0} climbs`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: COMMUNITY SPONSORS */}
          {activeTab === 'sponsors' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold text-forest-950 dark:text-slate-100">
                    {sponsors.length} {sponsors.length === 1 ? 'Sponsor' : 'Sponsors'}
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 font-mono font-bold text-amber-700 dark:text-amber-300">
                    Total: ₱
                    {sponsors
                      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0)
                      .toLocaleString('en-PH')}
                  </span>
                </div>

                <Button size="sm" variant="primary" onClick={openAddSponsorModal}>
                  <Plus className="h-4 w-4" />
                  <span>Add Sponsor</span>
                </Button>
              </div>

              <div className="card overflow-hidden">
                {sponsors.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <Coffee className="h-8 w-8 text-amber-500 mx-auto" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No sponsors added yet. Add your first community supporter to showcase them on /sponsors.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <th className="py-3 px-4">Sponsor</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 text-sm">
                        {sponsors.map((s) => (
                          <tr
                            key={s.id}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                {s.photoURL ? (
                                  <img
                                    src={s.photoURL}
                                    alt={s.name}
                                    className="w-9 h-9 rounded-full object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                    <Coffee className="h-4 w-4" />
                                  </div>
                                )}
                                <div>
                                  {s.uid ? (
                                    <Link
                                      to={`/hikers/${s.uid}`}
                                      className="font-semibold text-forest-950 dark:text-slate-100 hover:text-sunrise-500 transition-colors"
                                    >
                                      {s.name}
                                    </Link>
                                  ) : (
                                    <span className="font-semibold text-forest-950 dark:text-slate-100">
                                      {s.name}
                                    </span>
                                  )}
                                  <p className="text-[11px] text-slate-400">
                                    {s.uid ? 'Linked Hiker Account' : 'Guest Sponsor'}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-amber-600 dark:text-amber-400">
                              {Number(s.amount) > 0
                                ? `₱${Number(s.amount).toLocaleString('en-PH')}`
                                : '—'}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-slate-500 dark:text-slate-400">
                              {s.date || '—'}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditSponsorModal(s)}
                                  className="p-2 rounded-lg text-slate-500 hover:text-sunrise-600 hover:bg-sunrise-500/10 transition-colors cursor-pointer"
                                  title="Edit sponsor"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === s.id}
                                  onClick={() => handleDeleteSponsor(s)}
                                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                                  title="Remove sponsor"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Sponsor Modal */}
      {sponsorModalOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={resetSponsorForm}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-sponsor-modal-title"
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <h2
                id="admin-sponsor-modal-title"
                className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 flex items-center gap-2"
              >
                <Coffee className="h-4 w-4 text-amber-500" />
                <span>{editingSponsorId ? 'Edit Sponsor' : 'Add Community Sponsor'}</span>
              </h2>
              <button
                type="button"
                onClick={resetSponsorForm}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close sponsor dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSponsor} className="p-6 space-y-4 overflow-y-auto">
              {/* Optional: Link to existing SummitLog user */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Link Registered User (Optional)
                </label>
                {sponsorUid ? (
                  <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {sponsorPhoto && (
                        <img
                          src={sponsorPhoto}
                          alt={sponsorName}
                          className="w-8 h-8 rounded-full object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-forest-950 dark:text-slate-100 truncate">
                          {sponsorName}
                        </p>
                        <p className="text-[11px] text-amber-700 dark:text-amber-300">
                          Will auto-award Coffee Sponsor sticker
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSponsorUid('')
                        setSponsorPhoto('')
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-600 px-2 py-1 cursor-pointer"
                    >
                      Unlink
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        value={sponsorUserSearch}
                        onChange={(e) => setSponsorUserSearch(e.target.value)}
                        placeholder="Search registered hiker by name or email..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                      />
                    </div>
                    {sponsorUserSearch.trim() && (() => {
                      const q = sponsorUserSearch.trim().toLowerCase()
                      const matches = users
                        .filter((u) =>
                          `${u.displayName || ''} ${u.email || ''}`.toLowerCase().includes(q)
                        )
                        .slice(0, 5)
                      return (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-sm">
                          {matches.length === 0 ? (
                            <p className="px-3 py-2 text-xs text-slate-500">
                              No matching user found. You can still type their name below.
                            </p>
                          ) : (
                            matches.map((u) => {
                              const uid = u.uid || u.id
                              return (
                                <button
                                  key={uid}
                                  type="button"
                                  onClick={() => {
                                    setSponsorUid(uid)
                                    setSponsorName(u.displayName || 'Hiker')
                                    setSponsorPhoto(u.photoURL || '')
                                    setSponsorUserSearch('')
                                  }}
                                  className="w-full px-3 py-2 text-left text-xs flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                >
                                  <img
                                    src={
                                      u.photoURL ||
                                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`
                                    }
                                    alt={u.displayName}
                                    className="w-7 h-7 rounded-full object-cover shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-semibold text-forest-950 dark:text-slate-100 truncate">
                                      {u.displayName || 'Hiker'}
                                    </p>
                                    <p className="text-[11px] text-slate-400 truncate">
                                      {u.email}
                                    </p>
                                  </div>
                                </button>
                              )
                            })
                          )}
                        </div>
                      )
                    })()}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={sponsorName}
                    onChange={(e) => setSponsorName(e.target.value)}
                    placeholder="e.g. Juan Dela Cruz"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Amount (PHP) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="any"
                    value={sponsorAmount}
                    onChange={(e) => setSponsorAmount(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={sponsorDate}
                  onChange={(e) => setSponsorDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <Button type="button" size="sm" variant="outline" onClick={resetSponsorForm}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  variant="primary"
                  loading={busyId === (editingSponsorId || 'save-sponsor')}
                >
                  <Check className="h-4 w-4" />
                  <span>{editingSponsorId ? 'Update Sponsor' : 'Save Sponsor'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Mountain Popup Modal */}
      {mountainModalOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={resetMountainForm}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-mountain-modal-title"
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <h2
                id="admin-mountain-modal-title"
                className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 flex items-center gap-2"
              >
                {editingMountainId ? (
                  <Pencil className="h-4 w-4 text-sunrise-500" />
                ) : (
                  <Plus className="h-4 w-4 text-sunrise-500" />
                )}
                <span>{editingMountainId ? 'Edit Mountain' : 'Add Mountain'}</span>
              </h2>
              <button
                type="button"
                onClick={resetMountainForm}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddMountain} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Mountain Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mt. Apo"
                  value={mtnName}
                  onChange={(e) => setMtnName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Province / Location *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Davao del Sur"
                    value={mtnLocation}
                    onChange={(e) => setMtnLocation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Region
                  </label>
                  <select
                    value={mtnRegion}
                    onChange={(e) => setMtnRegion(e.target.value)}
                    aria-label="Region"
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  >
                    <option value="luzon">Luzon</option>
                    <option value="visayas">Visayas</option>
                    <option value="mindanao">Mindanao</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Elevation (MASL)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="1500"
                    value={mtnElevation}
                    onChange={(e) => setMtnElevation(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={mtnDifficulty}
                    onChange={(e) => setMtnDifficulty(e.target.value)}
                    className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm"
                  >
                    <option value="easy">Easy</option>
                    <option value="moderate">Moderate</option>
                    <option value="hard">Hard</option>
                    <option value="extreme">Extreme</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={mtnCover}
                  onChange={(e) => setMtnCover(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                {mtnCover.trim() && (
                  <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 h-28">
                    <img
                      src={mtnCover.trim()}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Map Location / Coordinates (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 6.9875, 125.2708 or Mt. Apo, Davao del Sur"
                  value={mtnMapLocation}
                  onChange={(e) => setMtnMapLocation(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Short description..."
                  value={mtnDesc}
                  onChange={(e) => setMtnDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <Button type="button" variant="outline" size="sm" onClick={resetMountainForm}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={busyId === (editingMountainId || 'new-mountain')}
                >
                  {editingMountainId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  <span>{editingMountainId ? 'Update Mountain' : 'Add Mountain'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cover Image Preview Popup Modal */}
      {previewImageMountain && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImageMountain(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mountain-image-preview-title"
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3
                  id="mountain-image-preview-title"
                  className="font-heading text-base font-bold text-forest-950 dark:text-slate-50 truncate"
                >
                  {previewImageMountain.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {previewImageMountain.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImageMountain(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close image preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={previewImageMountain.coverImage}
                alt={previewImageMountain.name}
                className="w-full max-h-[70vh] object-contain"
              />
            </div>
            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              {safeExternalUrl(previewImageMountain.coverImage) ? (
                <a
                  href={safeExternalUrl(previewImageMountain.coverImage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-sunrise-600 dark:text-sunrise-400 hover:underline truncate"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{previewImageMountain.coverImage}</span>
                </a>
              ) : (
                <span className="text-xs text-slate-400">Invalid URL</span>
              )}
              <Button size="sm" variant="outline" onClick={() => setPreviewImageMountain(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Collectible Stickers Modal */}
      {badgeUserTarget && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setBadgeUserTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-badges-title"
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3
                  id="manage-badges-title"
                  className="font-heading text-base font-bold text-forest-950 dark:text-slate-50 flex items-center gap-2"
                >
                  <Award className="h-4 w-4 text-amber-500 shrink-0" />
                  <span className="truncate">Collectible Stickers</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {badgeUserTarget.displayName || badgeUserTarget.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBadgeUserTarget(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close stickers dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto">
              {SPECIAL_COLLECTIBLE_BADGES.map((badge) => {
                const Icon = badge.icon
                const active = selectedUserBadges.includes(badge.id)
                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => toggleSpecialBadge(badge.id)}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-sunrise-500/10 border-sunrise-500/50 dark:border-sunrise-400/50'
                        : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${badge.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-forest-950 dark:text-slate-100">
                          {badge.name}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {badge.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-sunrise-500 border-sunrise-500 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setBadgeUserTarget(null)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={handleSaveUserBadges}>
                <Check className="h-4 w-4" />
                <span>Save Stickers</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmConfig)}
        onClose={() => !confirmBusy && setConfirmConfig(null)}
        onConfirm={executeConfirmedAction}
        title={confirmConfig?.title}
        message={confirmConfig?.message}
        confirmLabel={confirmConfig?.confirmLabel}
        variant={confirmConfig?.variant}
        loading={confirmBusy}
      />
    </div>
  )
}
