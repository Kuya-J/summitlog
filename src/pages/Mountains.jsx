import { useState, useMemo } from 'react'
import { Search, SlidersHorizontal, X, RotateCcw } from 'lucide-react'
import { useMountains } from '../hooks/useMountains'
import { MountainCard } from '../components/home/MountainsSection'
import { Skeleton } from '../components/ui/Skeleton'

const DIFFICULTIES = [
  { id: 'all', label: 'All Levels' },
  { id: 'easy', label: 'Easy' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'hard', label: 'Hard' },
  { id: 'extreme', label: 'Extreme' },
]

export default function Mountains() {
  const { mountains, loading, error } = useMountains()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('all')

  const filteredMountains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return mountains.filter((m) => {
      const matchesDifficulty =
        selectedDifficulty === 'all' || (m.difficulty || 'moderate') === selectedDifficulty
      const matchesSearch =
        !q ||
        m.name?.toLowerCase().includes(q) ||
        m.location?.toLowerCase().includes(q) ||
        m.region?.toLowerCase().includes(q)
      return matchesDifficulty && matchesSearch
    })
  }, [mountains, searchQuery, selectedDifficulty])

  const isSearching = Boolean(searchQuery.trim())
  const visibleMountains = isSearching ? filteredMountains : filteredMountains.slice(0, 9)
  const hasMoreHidden = !isSearching && filteredMountains.length > 9

  return (
    <div className="flex-1 bg-slate-50/60 dark:bg-slate-950">
      {/* Page Header */}
      <section className="bg-white dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 py-14 lg:py-20">
        <div className="section-container">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sunrise-600 dark:text-sunrise-400 mb-2">
            Explore the Archipelago
          </span>
          <h1 className="section-title mb-3">Philippine Mountains</h1>
          <p className="section-subtitle">
            Browse trails across Luzon, Visayas, and Mindanao—complete with summit elevations, difficulty ratings, and accredited local guides.
          </p>

          {/* Search & Difficulty Filter Bar */}
          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by peak, province, or region..."
                aria-label="Search mountains"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-forest-950 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sunrise-500/40 focus:border-sunrise-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Difficulty:</span>
              </span>
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    selectedDifficulty === diff.id
                      ? 'bg-sunrise-500 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                  }`}
                >
                  {diff.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="py-12 lg:py-16">
        <div className="section-container">
          {error ? (
            <div className="card p-12 text-center max-w-lg mx-auto">
              <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn btn-primary"
              >
                Try Again
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card h-96 p-6 space-y-4">
                  <Skeleton variant="card" />
                  <Skeleton variant="title" />
                  <Skeleton variant="text" />
                </div>
              ))}
            </div>
          ) : filteredMountains.length === 0 ? (
            <div className="card px-8 py-12 sm:py-14 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-heading text-lg sm:text-xl font-bold text-forest-950 dark:text-slate-50 mb-1.5">
                No matching mountains
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                {searchQuery.trim()
                  ? `We couldn't find any peaks matching “${searchQuery.trim()}”. Try another name or clear your filters.`
                  : 'No peaks match the selected difficulty level right now.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setSelectedDifficulty('all')
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6">
                <p>
                  Showing{' '}
                  <strong className="text-forest-950 dark:text-slate-200">
                    {visibleMountains.length}
                  </strong>
                  {hasMoreHidden && (
                    <>
                      {' '}
                      of{' '}
                      <strong className="text-forest-950 dark:text-slate-200">
                        {filteredMountains.length}
                      </strong>
                    </>
                  )}{' '}
                  {filteredMountains.length === 1 ? 'mountain' : 'mountains'}
                </p>
                {hasMoreHidden && (
                  <span className="text-xs text-sunrise-600 dark:text-sunrise-400 font-medium">
                    Search above to discover all {filteredMountains.length} peaks
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {visibleMountains.map((mountain) => (
                  <MountainCard key={mountain.id} mountain={mountain} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
