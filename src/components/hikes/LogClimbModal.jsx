import { useState, useMemo, useRef, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X,
  Mountain,
  Calendar,
  Link2,
  CheckCircle2,
  Search,
  MapPin,
} from 'lucide-react'
import { useMountains } from '../../hooks/useMountains'
import { useAllGuides } from '../../hooks/useGuides'
import { useUserHikes } from '../../hooks/useUserHikes'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { submitClimbLog, validateClimbAntiCheat } from '../../lib/firestore'
import Button from '../ui/Button'

const TODAY = new Date().toISOString().slice(0, 10)

export default function LogClimbModal({ isOpen, onClose, onSuccess }) {
  const { user, isSuperAdmin, refreshUser } = useAuth()
  const toast = useToast()
  const { mountains } = useMountains()
  const { guides } = useAllGuides()
  const { hikes: existingUserHikes } = useUserHikes(user?.uid)

  const [selectedId, setSelectedId] = useState('')
  const [mountainQuery, setMountainQuery] = useState('')
  const [mountainDropdownOpen, setMountainDropdownOpen] = useState(false)
  const [date, setDate] = useState(TODAY)
  const [proofUrl, setProofUrl] = useState('')
  const [companionGuide, setCompanionGuide] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [submittedPending, setSubmittedPending] = useState(false)
  const mountainBoxRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (mountainBoxRef.current && !mountainBoxRef.current.contains(e.target)) {
        setMountainDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const activeMountain =
    mountains.find((m) => m.id === selectedId) || null
  const activeMountainId = activeMountain?.id || ''

  const matchingMountains = useMemo(() => {
    const q = mountainQuery.trim().toLowerCase()
    if (!q) return mountains.slice(0, 8)
    return mountains
      .filter(
        (m) =>
          m.name?.toLowerCase().includes(q) ||
          m.location?.toLowerCase().includes(q)
      )
      .slice(0, 8)
  }, [mountains, mountainQuery])

  const mountainGuides = guides.filter((g) => {
    if (!activeMountainId) return false
    if (Array.isArray(g.mountainIds) && g.mountainIds.includes(activeMountainId)) return true
    if (
      activeMountain?.name &&
      g.mountain?.toLowerCase().includes(activeMountain.name.toLowerCase())
    ) {
      return true
    }
    return false
  })

  const distanceKm = Number(activeMountain?.distanceKm) || 10
  const maxElevation = Number(activeMountain?.elevation) || 1000
  const durationHours = Number(activeMountain?.avgDurationHours) || 6

  const handleSelectMountain = (m) => {
    setSelectedId(m.id)
    setMountainQuery(m.name)
    setCompanionGuide('')
    setMountainDropdownOpen(false)
  }

  const handleClearMountain = () => {
    setSelectedId('')
    setMountainQuery('')
    setCompanionGuide('')
    setMountainDropdownOpen(false)
  }

  const handleClose = () => {
    setSubmittedPending(false)
    setErrorMsg('')
    onClose?.()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return
    if (!activeMountain) {
      const msg = 'Please search and select a mountain from the list.'
      setErrorMsg(msg)
      toast.error(msg, 'Select a Mountain')
      return
    }
    setErrorMsg('')

    const payload = {
      mountainId: activeMountain.id,
      mountainName: activeMountain.name,
      trailName: '',
      proofUrl,
      companionGuide,
      distanceKm: Number(distanceKm),
      maxElevation: Number(maxElevation),
      durationHours: Number(durationHours),
      date,
      notes,
    }

    const antiCheatError = validateClimbAntiCheat(
      payload,
      activeMountain,
      existingUserHikes
    )
    if (antiCheatError) {
      setErrorMsg(antiCheatError)
      toast.error(antiCheatError, 'Climb Validation')
      return
    }

    try {
      setSubmitting(true)
      const result = await submitClimbLog(user, payload)
      await refreshUser()
      setProofUrl('')
      setNotes('')
      onSuccess?.(result)

      if (result.status === 'pending') {
        setSubmittedPending(true)
        toast.success(
          'Climb proof submitted! It will join the Leaderboard once verified by the Superadmin.',
          'Climb Submitted'
        )
      } else {
        toast.success(
          `${activeMountain.name} climb published directly to the Leaderboard!`,
          'Climb Published'
        )
        handleClose()
      }
    } catch (err) {
      if (
        err?.code === 'permission-denied' ||
        String(err?.message || '').includes('insufficient permissions')
      ) {
        const msg =
          'Database permission denied: please paste and publish the updated firestore.rules in your database Rules console.'
        setErrorMsg(msg)
        toast.error(msg, 'Permission Denied')
      } else {
        const msg = err?.message || 'Unable to submit climb log. Please try again.'
        setErrorMsg(msg)
        toast.error(msg, 'Submission Failed')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-climb-title"
        >
          <motion.div
            className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 my-8"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            {submittedPending ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-display text-2xl font-bold text-forest-950 dark:text-slate-50 mb-2">
                  Climb Submitted for Verification!
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                  To keep the SummitLog Leaderboard fair for every climber, the Superadmin will check your proof link before adding this ascent to the official rankings and Home page showcase.
                </p>
                <Button variant="primary" onClick={handleClose} className="w-full justify-center">
                  Done
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-sunrise-500/10 border border-sunrise-500/20 flex items-center justify-center text-sunrise-500">
                    <Mountain className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2
                    id="log-climb-title"
                    className="font-display text-2xl font-bold text-forest-950 dark:text-slate-50"
                  >
                    Submit Verified Climb
                  </h2>
                </div>

                {errorMsg && (
                  <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div ref={mountainBoxRef} className="relative">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                      Mountain *
                    </label>
                    <div className="relative">
                      <Search
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        required
                        value={mountainQuery}
                        onFocus={() => setMountainDropdownOpen(true)}
                        onChange={(e) => {
                          setMountainQuery(e.target.value)
                          setSelectedId('')
                          setCompanionGuide('')
                          setMountainDropdownOpen(true)
                        }}
                        placeholder="Search mountain name or province..."
                        className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-forest-950 dark:text-slate-100 placeholder:text-slate-400"
                      />
                      {mountainQuery && (
                        <button
                          type="button"
                          onClick={handleClearMountain}
                          aria-label="Clear mountain"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {mountainDropdownOpen && (
                      <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-30 max-h-56 overflow-y-auto">
                        {matchingMountains.length === 0 ? (
                          <p className="px-3.5 py-2.5 text-xs text-slate-400">
                            No matching mountains found.
                          </p>
                        ) : (
                          matchingMountains.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => handleSelectMountain(m)}
                              className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                                selectedId === m.id
                                  ? 'font-semibold text-sunrise-600 dark:text-sunrise-400 bg-sunrise-500/5'
                                  : 'text-forest-950 dark:text-slate-100'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 min-w-0">
                                <MapPin className="h-3.5 w-3.5 text-sunrise-500 shrink-0" />
                                <span className="truncate">{m.name}</span>
                              </span>
                              <span className="text-[11px] text-slate-400 shrink-0">
                                {m.elevation ? `${m.elevation.toLocaleString()}m` : ''}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                      <Link2 className="h-3.5 w-3.5 inline mr-1 text-sunrise-500" />
                      Proof Link *
                    </label>
                    <input
                      type="url"
                      required
                      value={proofUrl}
                      onChange={(e) => setProofUrl(e.target.value)}
                      placeholder="FB post, Strava, or summit photo URL"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                        <Calendar className="h-3.5 w-3.5 inline mr-1 text-sunrise-500" />
                        Date *
                      </label>
                      <input
                        type="date"
                        value={date}
                        max={TODAY}
                        onChange={(e) => setDate(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                        Guide
                      </label>
                      <select
                        value={companionGuide}
                        onChange={(e) => setCompanionGuide(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-forest-950 dark:text-slate-100"
                      >
                        <option value="">
                          {mountainGuides.length > 0 ? 'None' : 'No guide'}
                        </option>
                        {mountainGuides.map((g) => (
                          <option key={g.id} value={g.name}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                      Notes
                    </label>
                    <textarea
                      rows={2}
                      maxLength={220}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share your climb story (optional)..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <Button type="button" variant="ghost" size="sm" onClick={handleClose}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="md" loading={submitting}>
                      {isSuperAdmin ? 'Publish Climb' : 'Submit Climb Proof'}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
