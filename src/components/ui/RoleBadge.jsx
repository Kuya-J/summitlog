import { Compass, Footprints, Crown } from 'lucide-react'
import { normalizeRole } from '../../lib/firestore'

const ROLE_CONFIG = {
  admin: {
    label: 'Admin',
    fullLabel: 'Admin',
    icon: Crown,
    classes:
      'bg-amber-500/12 text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-500/25',
  },
  tourguide: {
    label: 'Tour Guide',
    fullLabel: 'Verified Tour Guide',
    icon: Compass,
    classes:
      'bg-forest-500/12 text-forest-700 dark:bg-forest-500/20 dark:text-forest-300 ring-1 ring-inset ring-forest-500/25',
  },
  hiker: {
    label: 'Hiker',
    fullLabel: 'Community Hiker',
    icon: Footprints,
    classes:
      'bg-sunrise-500/12 text-sunrise-700 dark:bg-sunrise-500/20 dark:text-sunrise-300 ring-1 ring-inset ring-sunrise-500/25',
  },
}

export default function RoleBadge({ role, size = 'sm', iconOnly = false, className = '' }) {
  const normalized = normalizeRole(role)
  const config = ROLE_CONFIG[normalized] || ROLE_CONFIG.hiker
  const Icon = config.icon

  if (iconOnly) {
    return (
      <span
        title={config.fullLabel}
        aria-label={config.fullLabel}
        className={`inline-flex items-center justify-center w-4 h-4 rounded-full bg-white dark:bg-slate-900 shadow-sm ${config.classes} ${className}`}
      >
        <Icon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      </span>
    )
  }

  const isXs = size === 'xs'
  const sizeClasses = isXs
    ? 'px-1.5 py-[2px] text-[10px] leading-tight gap-1'
    : 'px-2 py-0.5 text-[11px] leading-tight gap-1'

  return (
    <span
      title={config.fullLabel}
      className={`inline-flex items-center rounded-md font-semibold tracking-tight whitespace-nowrap shrink-0 ${sizeClasses} ${config.classes} ${className}`}
    >
      <Icon className={isXs ? 'h-2.5 w-2.5 shrink-0' : 'h-3 w-3 shrink-0'} aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  )
}
