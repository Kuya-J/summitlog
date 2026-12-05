import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

function FacebookIcon({ className }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="relative bg-slate-950 text-slate-300 border-t border-white/10 mt-auto overflow-hidden">
      {/* Subtle Top Accent Line */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sunrise-500/50 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="section-container py-12 lg:py-16 relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center">
              <img
                src="/logo.png"
                alt="SummitLog logo"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              The community hub for Philippine mountain hikers. Track verified summits, climb the leaderboard, and connect with accredited local trail guides.
            </p>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-heading font-semibold text-xs uppercase tracking-widest mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/mountains" className="hover:text-white transition-colors">
                  Mountains
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-white transition-colors">
                  Leaderboard
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-white transition-colors">
                  Tour Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Legal */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-heading font-semibold text-xs uppercase tracking-widest mb-4">
              Community
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/sponsors" className="hover:text-white transition-colors">
                  Sponsors
                </Link>
              </li>
              <li>
                <Link to="/buy-me-a-coffee" className="hover:text-white transition-colors">
                  Buy Me a Coffee
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-heading font-semibold text-xs uppercase tracking-widest mb-4">
              Follow Us
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3.5">
              Connect for trail updates, feature releases, and community highlights on Facebook.
            </p>
            <a
              href="https://www.facebook.com/code.write.debug.learn.build.repeat.improve.grow"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-[#1877F2] border border-white/10 hover:border-[#1877F2] text-slate-200 hover:text-white text-xs font-semibold transition-all"
              aria-label="Follow on Facebook"
            >
              <FacebookIcon className="h-4 w-4 shrink-0" />
              <span>Facebook</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© {CURRENT_YEAR} SummitLog. Built for Philippine mountain hikers.</p>
          <p className="font-medium italic text-sunrise-400/90">
            “Every Climb Has a Story.”
          </p>
        </div>
      </div>
    </footer>
  )
}

export { Footer }
