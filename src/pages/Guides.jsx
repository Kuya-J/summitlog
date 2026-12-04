import { useState, useMemo, useRef, useEffect } from 'react'
import { Search, ShieldCheck, X, MapPin } from 'lucide-react'
import { useAllGuides } from '../hooks/useGuides'
import { useMountains } from '../hooks/useMountains'
import { GuideCard } from '../components/home/GuidesSection'

export default function Guides() {
  const { guides, loading } = useAllGuides()
  const { mountains } = useMountains()
  const [selectedMountain, setSelectedMountain] = useState('all')
  const [mountainQuery, setMountainQuery] = useState('')
  const [mountainDropdownOpen, setMountainDropdownOpen] = useState(false)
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

  const handleSelectMountain = (m) => {
    setSelectedMountain(m.id)
    setMountainQuery(m.name)
    setMountainDropdownOpen(false)
  }

  const handleClearMountain = () => {
    setSelectedMountain('all')
    setMountainQuery('')
    setMountainDropdownOpen(false)
  }

  const filteredGuides = useMemo(() => {
    if (selectedMountain === 'all') return guides
    return guides.filter((guide) => guide.mountainIds?.includes(selectedMountain))
  }, [guides, selectedMountain])

  return (
    <div className="flex-1 bg-slate-50/60 dark:bg-slate-950">
      {/* Header */}
      <section className="bg-white dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 py-14 lg:py-20">
        <div className="section-container">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sunrise-600 dark:text-sunrise-400 mb-2">
            Verified Local Leaders
          </span>
          <h1 className="section-title mb-3">Certified Tour Guides</h1>
          <p className="section-subtitle">
            Connect directly with LGU and DOT-accredited Philippine mountain guides for safe trail navigation, permits, and multi-day climbs.
          </p>

          {/* Searchable Mountain Filter */}
          <div className="mt-8">
            <div ref={mountainBoxRef} className="relative max-w-md">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={mountainQuery}
                onFocus={() => setMountainDropdownOpen(true)}
                onChange={(e) => {
                  setMountainQuery(e.target.value)
                  setMountainDropdownOpen(true)
                  if (!e.target.value.trim()) setSelectedMountain('all')
                }}
                placeholder="Search a mountain to filter guides..."
                aria-label="Search mountain filter"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-forest-950 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sunrise-500/40 focus:border-sunrise-500"
              />
              {(mountainQuery || selectedMountain !== 'all') && (
                <button
                  type="button"
                  onClick={handleClearMountain}
                  aria-label="Clear mountain filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {mountainDropdownOpen && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-30 max-h-64 overflow-y-auto">
                  <button
                    type="button"
                    onClick={handleClearMountain}
                    className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                      selectedMountain === 'all'
                        ? 'font-semibold text-sunrise-600 dark:text-sunrise-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>All Mountains</span>
                    {selectedMountain === 'all' && <span className="text-[11px]">Active</span>}
                  </button>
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
                          selectedMountain === m.id
                            ? 'font-semibold text-sunrise-600 dark:text-sunrise-400 bg-sunrise-500/5'
                            : 'text-forest-950 dark:text-slate-100'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="h-3.5 w-3.5 text-sunrise-500 shrink-0" />
                          <span className="truncate">{m.name}</span>
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {m.elevation ? `${m.elevation}m` : ''}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Guides Grid */}
      <section className="py-12 lg:py-16">
        <div className="section-container">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card h-96 animate-pulse bg-slate-200/70 dark:bg-slate-800/60" />
              ))}
            </div>
          ) : filteredGuides.length === 0 ? (
            <div className="card p-12 text-center max-w-lg mx-auto">
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-2">
                No matching guides
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                Try clearing your search or choosing another mountain range.
              </p>
              <button
                type="button"
                onClick={handleClearMountain}
                className="btn btn-outline"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6">
                Showing <strong className="text-forest-950 dark:text-slate-200">{filteredGuides.length}</strong>{' '}
                certified {filteredGuides.length === 1 ? 'guide' : 'guides'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredGuides.map((guide, idx) => (
                  <GuideCard key={guide.id} guide={guide} index={idx} />
                ))}
              </div>
            </>
          )}

          {/* Safety Callout */}
          <div className="mt-14 card p-6 sm:p-8 bg-forest-900 dark:bg-slate-900 text-white border-forest-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-6 w-6 text-emerald-300" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-lg sm:text-xl font-bold text-white mb-1">
                  Always Verify LGU & DENR Permits
                </h2>
                <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                  Guides listed on SummitLog are community-vetted local professionals. Always coordinate DENR/PAMB registration and trailhead orientation prior to your climb date.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
