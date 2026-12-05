import { Mountain, Flame, Users, Award } from 'lucide-react'
import { useCommunityStats } from '../../hooks/useCommunityStats'

export default function StatsStrip() {
  const { stats } = useCommunityStats()

  const items = [
    {
      icon: Mountain,
      label: 'Mountains',
      value: Number(stats.mountainsCount || 0).toLocaleString(),
      unit: '',
      caption: 'Peaks listed',
      badgeClass: 'bg-forest-500/10 text-forest-700 dark:bg-forest-500/15 dark:text-forest-300',
    },
    {
      icon: Flame,
      label: 'Elevation',
      value: Number(stats.totalMasl || 0).toLocaleString(),
      unit: 'masl',
      caption: 'Verified summits',
      badgeClass: 'bg-sunrise-500/10 text-sunrise-600 dark:bg-sunrise-500/15 dark:text-sunrise-400',
    },
    {
      icon: Users,
      label: 'Hikers',
      value: Number(stats.hikersCount || 0).toLocaleString(),
      unit: '',
      caption: 'Registered',
      badgeClass: 'bg-forest-500/10 text-forest-700 dark:bg-forest-500/15 dark:text-forest-300',
    },
    {
      icon: Award,
      label: 'Guides',
      value: Number(stats.guidesCount || 0).toLocaleString(),
      unit: '',
      caption: 'Approved locals',
      badgeClass: 'bg-sunrise-500/10 text-sunrise-600 dark:bg-sunrise-500/15 dark:text-sunrise-400',
    },
  ]

  return (
    <section id="stats" className="relative z-20 bg-white dark:bg-slate-950 pb-4 sm:pb-8">
      <div className="section-container">
        <div className="-mt-8 sm:-mt-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-950/10 dark:shadow-black/40 overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {items.map((stat, idx) => {
              const Icon = stat.icon
              const borderClasses = [
                idx % 2 === 1 ? 'border-l border-slate-200/80 dark:border-slate-800' : '',
                idx >= 2 ? 'border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800' : '',
                idx > 0 ? 'lg:border-l border-slate-200/80 dark:border-slate-800' : '',
              ].join(' ')

              return (
                <div
                  key={stat.label}
                  className={`p-4 sm:px-6 sm:py-6 flex flex-col justify-between gap-2 sm:gap-3 ${borderClasses}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                      {stat.label}
                    </span>
                    <span
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 ${stat.badgeClass}`}
                    >
                      <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-forest-950 dark:text-slate-50">
                        {stat.value}
                      </span>
                      {stat.unit && (
                        <span className="text-xs sm:text-sm font-mono font-semibold text-slate-400 dark:text-slate-500">
                          {stat.unit}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {stat.caption}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
