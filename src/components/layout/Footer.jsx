import { Link } from 'react-router-dom'
import { Coffee } from 'lucide-react'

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
    <footer className="bg-forest-950 text-slate-300 border-t border-forest-900 mt-auto">
      <div className="section-container py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-forest-900/80">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-2">
              <img
                src="/logo.png"
                alt="SummitLog logo"
                className="h-12 w-auto rounded-xl shrink-0"
              />
            </Link>
            <p className="font-body italic font-medium text-sunrise-400 text-sm mb-3">
              “Every Climb Has a Story.”
            </p>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm mb-6">
              The premier community for Philippine mountain hikers. Track every summit, compete on mountain leaderboards, and connect with certified local trail guides.
            </p>
            <Link
              to="/buy-me-a-coffee"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-300 text-sm font-medium transition-colors"
            >
              <Coffee className="h-4 w-4" aria-hidden="true" />
              <span>Support SummitLog</span>
            </Link>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Explore</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link to="/" className="hover:text-sunrise-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/mountains" className="hover:text-sunrise-400 transition-colors">
                  Mountains Directory
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-sunrise-400 transition-colors">
                  Hiker Leaderboard
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-sunrise-400 transition-colors">
                  Certified Tour Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Legal */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Support & Legal</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link to="/sponsors" className="hover:text-sunrise-400 transition-colors">
                  Community Sponsors
                </Link>
              </li>
              <li>
                <Link to="/buy-me-a-coffee" className="hover:text-sunrise-400 transition-colors">
                  Buy Me a Coffee
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-sunrise-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Follow us</h4>
            <div className="flex items-center gap-2.5">
              <a
                href="https://www.facebook.com/code.write.debug.learn.build.repeat.improve.grow"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-forest-900 hover:bg-sunrise-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="SummitLog on Facebook"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {CURRENT_YEAR} SummitLog. Built for Philippine mountain hikers.</p>
          <p className="text-center sm:text-right">
            "Every Climb Has a Story."
          </p>
        </div>
      </div>
    </footer>
  )
}

export { Footer }
