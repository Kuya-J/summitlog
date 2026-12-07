import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useMountains } from '../hooks/useMountains'
import { getMyGuideShowcase, upsertMyGuideShowcase } from '../lib/firestore'
import { formatAppError } from '../lib/constants'
import { GuideCard } from '../components/home/GuidesSection'
import RoleBadge from '../components/ui/RoleBadge'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'

const STATUS_BADGE = {
  approved: {
    label: 'Live on Home',
    icon: CheckCircle2,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  pending: {
    label: 'Pending Approval',
    icon: Clock,
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  rejected: {
    label: 'Changes Requested',
    icon: AlertCircle,
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
}

export default function GuideStudio() {
  const { user, role } = useAuth()
  const toast = useToast()
  const { mountains } = useMountains()

  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [status, setStatus] = useState(null)

  const [name, setName] = useState('')
  const [photoURL, setPhotoURL] = useState('')
  const [selectedMountainIds, setSelectedMountainIds] = useState([])
  const [experience, setExperience] = useState('5')
  const [specialtiesText, setSpecialtiesText] = useState(
    'Trail Navigation, Wilderness First Aid, Multi-day Camping'
  )
  const [bio, setBio] = useState('')
  const [facebookUrl, setFacebookUrl] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [existingRating, setExistingRating] = useState(0)
  const [existingReviewsCount, setExistingReviewsCount] = useState(0)

  useEffect(() => {
    if (!user?.uid) return
    let mounted = true

    const loadMine = async () => {
      const existing = await getMyGuideShowcase(user.uid)
      if (!mounted) return
      if (existing) {
        setStatus(existing.status || 'pending')
        setName(existing.name || user.displayName || '')
        setPhotoURL(existing.photoURL || user.photoURL || '')
        setSelectedMountainIds(Array.isArray(existing.mountainIds) ? existing.mountainIds : [])
        setExperience(String(existing.experience || 5))
        setSpecialtiesText((existing.specialties || []).join(', '))
        setBio(existing.bio || '')
        setFacebookUrl(existing.facebookUrl || '')
        setPhone(existing.phone || '')
        setEmail(existing.email || user.email || '')
        setExistingRating(Number(existing.rating || 0))
        setExistingReviewsCount(Number(existing.reviewsCount || 0))
      } else {
        setName(user.displayName || '')
        setPhotoURL(user.photoURL || '')
        setEmail(user.email || '')
      }
    }

    loadMine()
    return () => {
      mounted = false
    }
  }, [user])

  const handleSelectMountain = (e) => {
    const id = e.target.value
    if (!id) return
    setSelectedMountainIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const removeMountain = (id) => {
    setSelectedMountainIds((prev) => prev.filter((item) => item !== id))
  }

  const clearMountains = () => {
    setSelectedMountainIds([])
  }

  const selectedMountains = mountains.filter((m) => selectedMountainIds.includes(m.id))
  const availableMountains = mountains.filter((m) => !selectedMountainIds.includes(m.id))

  const coveredMountainNames = selectedMountains.map((m) => m.name).join(', ')

  const parsedSpecialties = specialtiesText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const previewGuide = {
    id: user?.uid || 'preview',
    name: name || user?.displayName || 'Your Guide Name',
    photoURL: photoURL || user?.photoURL || '',
    mountain: coveredMountainNames || 'Select Mountains',
    mountainIds: selectedMountainIds,
    experience: Number(experience) || 1,
    rating: existingRating,
    reviewsCount: existingReviewsCount,
    specialties: parsedSpecialties,
    bio:
      bio ||
      'Introduce your guiding background, accreditations, and favorite trails.',
    facebookUrl,
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!user?.uid) return
    if (selectedMountainIds.length === 0) {
      toast.error('Please select at least one mountain you cover.', 'Select a Mountain')
      return
    }
    setConfirmOpen(true)
  }

  const executeSaveShowcase = async () => {
    if (!user?.uid) return
    try {
      setSaving(true)
      const saved = await upsertMyGuideShowcase(user.uid, {
        name,
        photoURL,
        bio,
        mountain: coveredMountainNames || 'Philippine Trails',
        mountainIds: selectedMountainIds,
        experience: Number(experience) || 1,
        specialties: parsedSpecialties,
        facebookUrl,
        phone,
        email,
      })
      setStatus(saved.status)
      setConfirmOpen(false)
      toast.success(
        'Your Tour Guide Showcase has been submitted for Admin approval!',
        'Showcase Submitted'
      )
    } catch (err) {
      setConfirmOpen(false)
      toast.error(formatAppError(err, 'Unable to update your guide showcase right now.'), 'Update Failed')
    } finally {
      setSaving(false)
    }
  }

  const statusMeta = status ? STATUS_BADGE[status] : null
  const StatusIcon = statusMeta?.icon

  return (
    <div className="flex-1 bg-slate-50/70 dark:bg-slate-950 py-8 lg:py-10">
      <div className="section-container max-w-6xl space-y-6">
        {/* Compact Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-sunrise-600 dark:hover:text-sunrise-400 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Profile</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-forest-950 dark:text-slate-50">
                My Guide Showcase
              </h1>
              <RoleBadge role={role} size="xs" />
            </div>
          </div>

          {statusMeta && (
            <span
              className={`inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl border text-xs font-semibold ${statusMeta.className}`}
            >
              <StatusIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{statusMeta.label}</span>
            </span>
          )}
        </div>

        {/* Main 2-Column Editor & Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-7 card p-6 space-y-6">
            {/* Section 1: Basic Profile */}
            <div className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Profile Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Years Exp *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Photo URL
                </label>
                <input
                  type="url"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Short Bio & Accreditations *
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={320}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="LGU/DOT accreditation, home trailhead, and guiding background..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>

            {/* Section 2: Mountains Covered & Specialties */}
            <div className="pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Mountains & Specialties
              </h2>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Mountains Covered *{' '}
                    {selectedMountains.length > 0 && (
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">
                        ({selectedMountains.length} selected)
                      </span>
                    )}
                  </label>
                  {selectedMountains.length > 1 && (
                    <button
                      type="button"
                      onClick={clearMountains}
                      className="text-[11px] font-semibold text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <select
                  value=""
                  onChange={handleSelectMountain}
                  disabled={availableMountains.length === 0}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-forest-950 dark:text-slate-100 disabled:opacity-60"
                >
                  <option value="" disabled>
                    {availableMountains.length > 0
                      ? selectedMountains.length > 0
                        ? 'Add another mountain...'
                        : 'Select mountains you guide...'
                      : 'All available mountains selected'}
                  </option>
                  {availableMountains.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.location ? `(${m.location})` : ''}
                    </option>
                  ))}
                </select>

                {selectedMountains.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {selectedMountains.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-semibold"
                      >
                        <span>{m.name}</span>
                        <button
                          type="button"
                          onClick={() => removeMountain(m.id)}
                          aria-label={`Remove ${m.name}`}
                          className="hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Specialties (comma-separated)
                </label>
                <input
                  type="text"
                  value={specialtiesText}
                  onChange={(e) => setSpecialtiesText(e.target.value)}
                  placeholder="Trail Navigation, Wilderness First Aid, Multi-day Camping"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>

            {/* Section 3: Contact */}
            <div className="pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Contact Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Facebook URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    placeholder="https://www.facebook.com/..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+63 917..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" size="lg" loading={saving} className="w-full justify-center">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <span>Submit for Approval</span>
              </Button>
            </div>
          </form>

          {/* Live Card Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Card Preview
              </span>
              <span className="text-xs text-sunrise-600 dark:text-sunrise-400 font-medium">
                {status === 'approved' ? 'Live' : 'Draft'}
              </span>
            </div>
            <GuideCard guide={previewGuide} isPreview />
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => !saving && setConfirmOpen(false)}
        onConfirm={executeSaveShowcase}
        title="Update Tour Guide Showcase"
        message={
          status === 'approved'
            ? 'Updating your guide card will temporarily pause it from the Home page until the Admin re-approves your changes. Continue?'
            : 'Submit your Tour Guide showcase details for Admin approval?'
        }
        confirmLabel="Submit Update"
        variant="primary"
        loading={saving}
      />
    </div>
  )
}
