import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Coffee, ShieldCheck, Mountain, Trophy, ArrowUpRight } from 'lucide-react'
import { useMountains } from '../hooks/useMountains'
import { useGuides } from '../hooks/useGuides'
import { useAuth } from '../context/AuthContext'
import HeroParallax from '../components/home/HeroParallax'
import StatsStrip from '../components/home/StatsStrip'
import MountainsSection from '../components/home/MountainsSection'
import LeaderboardSection from '../components/home/LeaderboardSection'
import GuidesSection from '../components/home/GuidesSection'
import RecentClimbsSection from '../components/home/RecentClimbsSection'
import LogClimbModal from '../components/hikes/LogClimbModal'

export default function Home() {
  const { mountains, loading: mountainsLoading } = useMountains()
  const { guides, loading: guidesLoading } = useGuides()
  const { user, isTourGuide } = useAuth()
  const [climbModalOpen, setClimbModalOpen] = useState(false)

  return (
    <div className="flex flex-col bg-white dark:bg-slate-950 text-forest-950 dark:text-slate-100">
      <HeroParallax mountains={mountains} />
      <StatsStrip />
      <MountainsSection mountains={mountains} loading={mountainsLoading} />
      <LeaderboardSection mountains={mountains} onOpenLogClimb={() => setClimbModalOpen(true)} />
      <GuidesSection guides={guides} loading={guidesLoading} />
      <RecentClimbsSection onOpenLogClimb={() => setClimbModalOpen(true)} />

      {/* Bottom Call-to-Action Banner */}
      <section className="py-16 lg:py-24 bg-white dark:bg-slate-950 border-t border-slate-200/70 dark:border-slate-800/80">
        <div className="section-container">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-950 via-slate-950 to-slate-900 border border-white/10 p-7 sm:p-10 lg:p-14 text-white shadow-2xl">
            {/* Subtle Ambient Glows */}
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-sunrise-500/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Copy & CTAs */}
              <div className="lg:col-span-7 text-left space-y-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-widest text-sunrise-300">
                  <Mountain className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Philippine Trail Community</span>
                </span>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1]">
                  {isTourGuide
                    ? 'Showcase Your Guiding Profile on SummitLog'
                    : 'Ready to Log Your Next Summit?'}
                </h2>

                <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
                  {isTourGuide
                    ? 'Keep your Tour Guide profile updated to feature directly on SummitLog—or log your verified climbs to rise on the leaderboard.'
                    : 'Track every verified peak, climb the unique-peak MASL leaderboard, collect badges, and connect with accredited local guides.'}
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  {isTourGuide && (
                    <Link
                      to="/guide-studio"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest-600 hover:bg-forest-500 text-white text-sm font-bold shadow-lg shadow-forest-900/30 transition-all hover:-translate-y-0.5"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Edit My Guide Showcase</span>
                    </Link>
                  )}

                  {user ? (
                    <button
                      type="button"
                      onClick={() => setClimbModalOpen(true)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest-600 hover:bg-forest-500 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white text-sm font-bold shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      <span>Log Your Adventure</span>
                    </button>
                  ) : (
                    <Link
                      to="/mountains"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest-600 hover:bg-forest-500 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white text-sm font-bold shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5"
                    >
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      <span>Explore Mountains</span>
                    </Link>
                  )}

                  <Link
                    to="/buy-me-a-coffee"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/15 text-sm font-semibold transition-all hover:-translate-y-0.5"
                  >
                    <Coffee className="h-4 w-4 text-sunrise-300" aria-hidden="true" />
                    <span>Buy Me a Coffee</span>
                  </Link>
                </div>
              </div>

              {/* Right Interactive Quick-Jump Cards */}
              <div className="lg:col-span-5 grid grid-cols-1 gap-3">
                <Link
                  to="/mountains"
                  className="group flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 hover:border-sunrise-400/40 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-forest-500/25 text-forest-300 flex items-center justify-center shrink-0">
                      <Mountain className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-white truncate">
                        {mountains.length > 0 ? `${mountains.length}+ Philippine Peaks` : 'Philippine Peaks'}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        Explore maps, elevation & difficulty
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-sunrise-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </Link>

                <Link
                  to="/leaderboard"
                  className="group flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 hover:border-sunrise-400/40 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-sunrise-500/20 text-sunrise-300 flex items-center justify-center shrink-0">
                      <Trophy className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-white truncate">
                        MASL Leaderboard
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        Compete by unique-peak elevation
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-sunrise-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </Link>

                <Link
                  to="/guides"
                  className="group flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 hover:border-sunrise-400/40 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-forest-500/25 text-forest-300 flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-white truncate">
                        Accredited Local Guides
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        Message verified guides directly
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-sunrise-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LogClimbModal isOpen={climbModalOpen} onClose={() => setClimbModalOpen(false)} />
    </div>
  )
}
