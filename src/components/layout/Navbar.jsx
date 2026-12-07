import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu,
  X,
  Sun,
  Moon,
  User,
  LogOut,
  Coffee,
  LayoutDashboard,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'

function getInitialDarkMode() {
  if (typeof window === 'undefined') return false
  const saved = localStorage.getItem('darkMode')
  if (saved !== null) {
    try {
      return JSON.parse(saved)
    } catch {
      return false
    }
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const NAV_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/mountains', label: 'Mountains' },
  { path: '/leaderboard', label: 'Leaderboard' },
  { path: '/guides', label: 'Guides' },
  { path: '/sponsors', label: 'Sponsors' },
  { path: '/buy-me-a-coffee', label: 'Buy Me a Coffee', isSupport: true },
]

export default function Navbar() {
  const { user, isAdmin, logout, openLoginModal } = useAuth()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(getInitialDarkMode)
  const [signoutConfirm, setSignoutConfirm] = useState(false)
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false)
  const avatarMenuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target)) {
        setAvatarMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
  }, [darkMode])

  const isHome = location.pathname === '/'
  const isOverHero = isHome && !scrolled

  const isLinkActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return (
    <>
      <header className="fixed top-3 sm:top-4 inset-x-0 z-40 px-4 sm:px-6 pointer-events-none">
        <div className="max-w-6xl mx-auto pointer-events-auto">
          <div
            className={`relative rounded-2xl transition-all duration-300 ${
              isOverHero
                ? 'bg-slate-950/25 backdrop-blur-md border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.22)]'
                : 'bg-white/70 dark:bg-slate-950/65 backdrop-blur-xl border border-slate-200/70 dark:border-white/10 shadow-[0_8px_30px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)]'
            }`}
          >
            <nav className="px-4 sm:px-6" aria-label="Main navigation">
              <div className="flex items-center justify-between h-14 lg:h-16 gap-4">
                {/* Brand */}
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 shrink-0 group"
                  aria-label="SummitLog Home"
                >
                  <img
                    src="/logo.png"
                    alt="SummitLog logo"
                    className="h-8 w-auto lg:h-9 rounded-xl shrink-0 transition-transform duration-200 group-hover:scale-105"
                  />
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 min-w-0">
                  {NAV_LINKS.map((link) => {
                    const active = isLinkActive(link.path)
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`relative inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-xl text-[13px] xl:text-sm font-medium transition-colors whitespace-nowrap ${
                          isOverHero
                            ? active
                              ? 'text-sunrise-300 bg-white/15'
                              : link.isSupport
                                ? 'text-amber-300 hover:bg-white/10'
                                : 'text-white/90 hover:text-white hover:bg-white/10'
                            : active
                              ? 'text-sunrise-600 dark:text-sunrise-400 bg-sunrise-500/10'
                              : link.isSupport
                                ? 'text-amber-700 dark:text-amber-400 hover:bg-amber-500/10'
                                : 'text-slate-700 dark:text-slate-200 hover:text-forest-950 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10'
                        }`}
                      >
                        {link.isSupport && <Coffee className="h-4 w-4 shrink-0" aria-hidden="true" />}
                        <span>{link.label}</span>
                      </Link>
                    )
                  })}
                </div>

                {/* Desktop Actions */}
                <div className="hidden lg:flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDarkMode((prev) => !prev)}
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${
                      isOverHero
                        ? 'text-white/90 hover:bg-white/10'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10'
                    }`}
                    aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  >
                    {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
                  </button>

                  {user ? (
                    <div ref={avatarMenuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setAvatarMenuOpen((prev) => !prev)}
                        title="Account menu"
                        aria-label="Account menu"
                        aria-expanded={avatarMenuOpen}
                        aria-haspopup="menu"
                        className={`inline-flex items-center justify-center rounded-full ring-2 transition-all cursor-pointer ${
                          isOverHero
                            ? 'ring-white/30 hover:ring-sunrise-400'
                            : 'ring-slate-200 dark:ring-slate-700 hover:ring-sunrise-500 dark:hover:ring-sunrise-400'
                        }`}
                      >
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt="Profile avatar"
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-full bg-sunrise-500 flex items-center justify-center text-white font-semibold text-xs">
                            {user.displayName?.[0]?.toUpperCase() || 'U'}
                          </div>
                        )}
                      </button>

                      {avatarMenuOpen && (
                        <div
                          role="menu"
                          className="absolute right-0 mt-2.5 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-50"
                        >
                          <Link
                            to={isAdmin ? '/admin' : '/profile'}
                            role="menuitem"
                            onClick={() => setAvatarMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-forest-950 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            {isAdmin ? (
                              <LayoutDashboard className="h-4 w-4 text-amber-500" />
                            ) : (
                              <User className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                            )}
                            <span>{isAdmin ? 'Dashboard' : 'Profile'}</span>
                          </Link>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setAvatarMenuOpen(false)
                              setSignoutConfirm(true)
                            }}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer text-left"
                          >
                            <LogOut className="h-4 w-4" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Button size="sm" onClick={openLoginModal} variant="primary">
                      <User className="h-4 w-4" />
                      <span>Sign In</span>
                    </Button>
                  )}
                </div>

                {/* Mobile Controls */}
                <div className="flex lg:hidden items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDarkMode((prev) => !prev)}
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${
                      isOverHero
                        ? 'text-white/90 hover:bg-white/10'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10'
                    }`}
                    aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  >
                    {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
                  </button>
                  <button
                    type="button"
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${
                      isOverHero
                        ? 'text-white hover:bg-white/10'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10'
                    }`}
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-expanded={mobileMenuOpen}
                    aria-controls="mobile-menu"
                    aria-label="Toggle menu"
                  >
                    {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                  </button>
                </div>
              </div>
            </nav>
          </div>

          {/* Floating Mobile Dropdown Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                id="mobile-menu"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="lg:hidden mt-2 rounded-2xl overflow-hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800 shadow-2xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto"
              >
                <div className="p-4 space-y-1">
                  {NAV_LINKS.map((link) => {
                    const active = isLinkActive(link.path)
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          active
                            ? 'bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                        }`}
                      >
                        {link.isSupport && <Coffee className="h-4 w-4 text-amber-500" aria-hidden="true" />}
                        <span>{link.label}</span>
                      </Link>
                    )
                  })}

                  <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800">
                    {user ? (
                      <div className="space-y-2">
                        <Link
                          to={isAdmin ? '/admin' : '/profile'}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900"
                        >
                          {user.photoURL ? (
                            <img src={user.photoURL} alt="Profile avatar" className="h-9 w-9 rounded-full object-cover" />
                          ) : (
                            <div className="h-9 w-9 rounded-full bg-sunrise-500 flex items-center justify-center text-white font-semibold text-sm">
                              {user.displayName?.[0]?.toUpperCase() || 'U'}
                            </div>
                          )}
                          <p className="text-sm font-semibold text-forest-950 dark:text-slate-100">
                            {isAdmin ? 'Dashboard' : 'My Profile'}
                          </p>
                        </Link>
                        <Button
                          variant="outline"
                          className="w-full justify-center"
                          onClick={() => {
                            setSignoutConfirm(true)
                            setMobileMenuOpen(false)
                          }}
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Sign Out</span>
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        className="w-full justify-center"
                        onClick={() => {
                          setMobileMenuOpen(false)
                          openLoginModal()
                        }}
                      >
                        <User className="h-4 w-4" />
                        <span>Join with Google</span>
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <ConfirmDialog
        isOpen={signoutConfirm}
        onClose={() => setSignoutConfirm(false)}
        onConfirm={() => {
          setSignoutConfirm(false)
          logout()
        }}
        title="Sign Out"
        message="Are you sure you want to sign out of your account?"
        confirmLabel="Sign Out"
        variant="danger"
      />
    </>
  )
}

export { Navbar }
