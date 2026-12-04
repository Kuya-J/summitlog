import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Coffee, ShieldCheck } from 'lucide-react'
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
  const { user, isTourGuide, isSuperAdmin, openLoginModal } = useAuth()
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
      <section className="py-20 lg:py-24 bg-white dark:bg-slate-950 border-t border-slate-200/70 dark:border-slate-800/80">
        <div className="section-container">
          <div className="rounded-3xl bg-gradient-to-br from-forest-900 via-forest-800 to-slate-900 p-8 sm:p-12 lg:p-16 text-center text-white shadow-xl">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              {isTourGuide
                ? 'Showcase Your Guiding Profile on SummitLog'
                : 'Ready to Log Your Next Summit?'}
            </h2>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              {isTourGuide
                ? 'Update your Tour Guide Showcase page and submit for Superadmin approval to feature directly on the Home page—or log a climb to join the leaderboard.'
                : 'Hikers and Certified Tour Guides climb together on SummitLog. Log your ascents to earn your leaderboard rank and showcase your climbs.'}
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
              {isTourGuide ? (
                <Link
                  to="/guide-studio"
                  className="w-full sm:w-auto btn bg-emerald-600 hover:bg-emerald-500 text-white px-7 py-3.5 text-base font-semibold shadow-lg"
                >
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <span>Edit My Guide Showcase</span>
                </Link>
              ) : isSuperAdmin ? (
                <Link
                  to="/admin"
                  className="w-full sm:w-auto btn bg-amber-500 hover:bg-amber-600 text-white px-7 py-3.5 text-base font-semibold shadow-lg"
                >
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <span>Open Superadmin Center</span>
                </Link>
              ) : null}

              {user ? (
                <button
                  type="button"
                  onClick={() => setClimbModalOpen(true)}
                  className="w-full sm:w-auto btn bg-sunrise-500 hover:bg-sunrise-600 text-white px-7 py-3.5 text-base font-semibold shadow-lg shadow-sunrise-500/25"
                >
                  <Compass className="h-5 w-5" aria-hidden="true" />
                  <span>Log a Climb</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="w-full sm:w-auto btn bg-sunrise-500 hover:bg-sunrise-600 text-white px-7 py-3.5 text-base font-semibold shadow-lg shadow-sunrise-500/25 cursor-pointer"
                >
                  <Compass className="h-5 w-5" aria-hidden="true" />
                  <span>Join with Google</span>
                </button>
              )}

              <Link
                to="/buy-me-a-coffee"
                className="w-full sm:w-auto btn bg-white/10 hover:bg-white/20 text-white border border-white/20 px-7 py-3.5 text-base font-semibold"
              >
                <Coffee className="h-5 w-5 text-amber-300" aria-hidden="true" />
                <span>Buy Me a Coffee</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <LogClimbModal isOpen={climbModalOpen} onClose={() => setClimbModalOpen(false)} />
    </div>
  )
}
