import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Coffee,
  Server,
  Database,
  ShieldCheck,
  Sparkles,
  Heart,
  ArrowLeft,
  QrCode,
  Award,
  CheckCircle2,
} from 'lucide-react'

const WHERE_IT_GOES = [
  {
    icon: Server,
    title: '24/7 Hosting & Speed',
    description:
      'Keeps SummitLog online, ad-free, and fast to load—even when checking mountain info on weak trail signal.',
    accent: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
  {
    icon: Database,
    title: 'Cloud Storage & Leaderboards',
    description:
      'Powers your verified climb logs, 120+ Philippine mountain records, and live community rankings.',
    accent: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    icon: ShieldCheck,
    title: 'Free Local Guide Listings',
    description:
      'Ensures accredited Filipino tour guides can showcase their profiles and connect with hikers at zero cost.',
    accent: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  {
    icon: Sparkles,
    title: 'New Features & Trail Updates',
    description:
      'Supports ongoing development, trail safety notes, collectible hiker stickers, and community tools.',
    accent: 'bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400',
  },
]

export default function BuyMeACoffee() {
  const customQrUrl = import.meta.env.VITE_DONATION_QR_URL || '/support-qr.jpg'
  const [qrLoadFailed, setQrLoadFailed] = useState(false)

  return (
    <div className="flex-1 bg-slate-50/70 dark:bg-slate-950 py-8 sm:py-10 lg:py-14">
      <div className="section-container max-w-5xl space-y-7 sm:space-y-10">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-sunrise-600 dark:hover:text-sunrise-400 mb-5 sm:mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold mb-3">
              <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Support the Community</span>
            </span>
            <h1 className="section-title mb-3">Buy Me a Coffee</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
              SummitLog is independently built for Philippine mountaineers—completely free and ad-free. If the platform helps you plan climbs or track your summits, you can fuel its upkeep by scanning the QR code below.
            </p>
          </div>
        </div>

        {/* Main 2-Column Layout: QR Card + Where Your Coffee Goes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Scan QR Code Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="card p-5 sm:p-7 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold mb-4 sm:mb-5">
                <QrCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Scan via InstaPay / E-Wallet</span>
              </div>

              <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 dark:border-slate-700 shadow-inner w-full max-w-[240px] sm:max-w-[260px] mx-auto mb-4 sm:mb-5">
                {!qrLoadFailed ? (
                  <img
                    src={customQrUrl}
                    alt="Support SummitLog InstaPay QR Code"
                    onError={() => setQrLoadFailed(true)}
                    className="w-full h-auto object-contain mx-auto rounded-lg"
                  />
                ) : (
                  <div className="aspect-square w-full flex flex-col items-center justify-center text-slate-400 gap-2">
                    <QrCode className="h-10 w-10" />
                    <span className="text-xs">QR Code Unavailable</span>
                  </div>
                )}
              </div>

              <h2 className="font-heading text-base font-bold text-forest-950 dark:text-slate-50 mb-1">
                100% Optional · Any Amount Helps
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Open your banking app or e-wallet and scan the QR code above. Every bit of support goes directly back into keeping SummitLog running smoothly.
              </p>
            </div>
          </div>

          {/* Right: Where Your Coffee Goes + Sponsor Sticker Perk */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <div className="card p-5 sm:p-7">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-xl bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400 flex items-center justify-center shrink-0">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-forest-950 dark:text-slate-50">
                    Where Your Coffee Goes
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Transparent breakdown of how community support powers SummitLog
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {WHERE_IT_GOES.map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800/80"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.accent}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-heading text-sm font-bold text-forest-950 dark:text-slate-100 mb-0.5">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Coffee Sponsor Collectible Sticker Perk */}
            <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-forest-900 via-forest-800 to-slate-900 p-5 sm:p-6 text-white shadow-xl flex flex-col sm:flex-row items-center gap-5">
              <div className="sticker-badge sticker-badge-unlocked -rotate-2 rounded-2xl p-3.5 w-32 shrink-0 bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 text-white ring-2 ring-white/90 shadow-lg shadow-amber-500/35 flex flex-col items-center text-center select-none">
                <div className="sticker-medal-float w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center mb-1.5">
                  <Coffee className="h-4 w-4 text-white" />
                </div>
                <span className="font-heading text-xs font-bold leading-tight">
                  Coffee Sponsor
                </span>
                <span className="mt-1 px-2 py-0.5 rounded-full bg-black/20 text-[9px] font-mono">
                  Page sponsor
                </span>
              </div>

              <div className="space-y-2 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Award className="h-3.5 w-3.5" />
                  <span>Supporter Perk</span>
                </div>
                <h3 className="font-display text-xl font-bold leading-tight">
                  Unlock the Coffee Sponsor Sticker
                </h3>
                <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
                  Supporters receive the exclusive animated <strong>Coffee Sponsor</strong> collectible sticker displayed permanently on their SummitLog hiker profile.
                </p>
                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-emerald-300">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Ad-free forever</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Community-funded</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
