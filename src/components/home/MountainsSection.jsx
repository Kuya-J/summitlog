import { Link } from 'react-router-dom'
import { Mountain, Clock, MapPin, ArrowRight, ImageOff } from 'lucide-react'
import { Skeleton } from '../ui/Skeleton'
import { DIFFICULTY_STYLES, formatMountainDuration } from '../../lib/constants'
import { useAuth } from '../../context/AuthContext'

export default function MountainsSection({ mountains = [], loading = false }) {
  const { isSuperAdmin } = useAuth()

  return (
    <section id="mountains" className="py-14 sm:py-20 lg:py-28 bg-white dark:bg-slate-950">
      <div className="section-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 lg:mb-14">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sunrise-600 dark:text-sunrise-400 mb-2">
              Trail Directory
            </span>
            <h2 className="section-title mb-3">Popular Mountains</h2>
            <p className="section-subtitle">
              Explore popular hiking destinations across the Philippines. View mountain elevations, trail distances, difficulty levels, and essential hiking information to help you plan your next adventure.
            </p>
          </div>
          <Link
            to="/mountains"
            className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-xl bg-forest-50 dark:bg-slate-900 border border-forest-200 dark:border-slate-800 text-forest-700 dark:text-slate-200 hover:border-sunrise-400 hover:text-sunrise-600 dark:hover:text-sunrise-400 transition-colors text-sm font-semibold shrink-0"
          >
            <span>View All Mountains</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : mountains.length === 0 ? (
          <div className="card p-12 text-center max-w-xl mx-auto">
            <Mountain className="h-10 w-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50 mb-1">
              No Mountains Added Yet
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
              Mountains published by the Superadmin in the database will appear here automatically.
            </p>
            {isSuperAdmin && (
              <Link to="/admin" className="btn btn-primary text-sm">
                Add Mountains in Admin
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mountains.slice(0, 6).map((mountain, idx) => (
              <MountainCard key={mountain.id} mountain={mountain} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function SkeletonCard() {
  return (
    <div className="card flex flex-col h-full">
      <div className="h-56 bg-slate-200 dark:bg-slate-800 animate-pulse" />
      <div className="p-6 space-y-4 flex-1">
        <Skeleton variant="title" />
        <Skeleton variant="text" className="w-1/2" />
        <Skeleton variant="text" className="w-full" />
        <Skeleton variant="text" className="w-4/5" />
      </div>
    </div>
  )
}

export function MountainCard({ mountain }) {
  const { id, name, location, elevation, difficulty = 'moderate', coverImage, description } = mountain

  return (
    <article className="card-hover group flex flex-col h-full">
      <Link to={`/mountains/${id}`} className="relative block h-56 overflow-hidden bg-slate-900">
        {coverImage ? (
          <img
            src={coverImage}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-800 via-forest-950 to-slate-900 flex flex-col items-center justify-center gap-2 text-slate-400">
            <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
              <ImageOff className="h-5 w-5 text-slate-400" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium tracking-wide text-slate-400">
              No Image Available
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm ${DIFFICULTY_STYLES[difficulty] || DIFFICULTY_STYLES.moderate
              }`}
          >
            {difficulty}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-sm text-white text-xs font-semibold">
            {Number(elevation || 0).toLocaleString()} masl
          </span>
        </div>
      </Link>

      <div className="p-6 flex flex-col flex-1">
        <div className="mb-3">
          <Link to={`/mountains/${id}`}>
            <h3 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 group-hover:text-sunrise-500 transition-colors">
              {name}
            </h3>
          </Link>
          <p className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mt-1">
            <MapPin className="h-3.5 w-3.5 text-sunrise-500 shrink-0" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </p>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-5">
          {description}
        </p>

        <div className="grid grid-cols-2 gap-3 py-3.5 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 mb-5 mt-auto">
          <div className="flex items-center gap-2">
            <Mountain className="h-4 w-4 text-forest-500 dark:text-forest-400 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Elevation
              </div>
              <div className="text-sm font-semibold text-forest-950 dark:text-slate-100">
                {Number(elevation || 0).toLocaleString()} m
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-sunrise-500 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Time
              </div>
              <div className="text-sm font-semibold text-forest-950 dark:text-slate-100">
                {formatMountainDuration(mountain)}
              </div>
            </div>
          </div>
        </div>

        <Link
          to={`/mountains/${id}`}
          className="inline-flex items-center justify-between text-sm font-semibold text-sunrise-600 dark:text-sunrise-400 group-hover:text-sunrise-500 transition-colors"
        >
          <span>View Trail Details</span>
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
