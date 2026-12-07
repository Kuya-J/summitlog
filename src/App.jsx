import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import LoginModal from './components/auth/LoginModal'
import FloatingAIBot from './components/ui/FloatingAIBot'
import Home from './pages/Home'
import Mountains from './pages/Mountains'
import MountainDetail from './pages/MountainDetail'
import Leaderboard from './pages/Leaderboard'
import Guides from './pages/Guides'
import Sponsors from './pages/Sponsors'
import SupportSummitLog from './pages/SupportSummitLog'
import PrivacyPolicy from './pages/LegalNotice'
import Profile from './pages/Profile'
import GuideStudio from './pages/GuideStudio'
import ProtectedRoute from './components/routing/ProtectedRoute'

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

function NotFound() {
  return (
    <section className="flex-1 flex items-center justify-center py-20 bg-slate-50 dark:bg-slate-950">
      <div className="section-container max-w-md text-center card p-10">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-sunrise-500 mb-2">
          404 · Off Trail
        </span>
        <h1 className="font-display text-3xl font-bold text-forest-950 dark:text-slate-50 mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
          Looks like this trail marker doesn’t exist. Head back to basecamp to explore mountains, leaderboards, and guides.
        </p>
        <Link to="/" className="btn btn-primary w-full justify-center">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Return to Home</span>
        </Link>
      </div>
    </section>
  )
}

function AppShell() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const { openLoginModal } = useAuth()
  const isAdminRoute = pathname === '/admin'
  const isHomeRoute = pathname === '/'

  useEffect(() => {
    if (state?.openLogin) {
      openLoginModal()
      navigate(pathname, { replace: true, state: {} })
    }
  }, [state, pathname, navigate, openLoginModal])

  useEffect(() => {
    const saved = localStorage.getItem('darkMode')
    let isDark = false
    if (saved !== null) {
      try {
        isDark = JSON.parse(saved)
      } catch {
        isDark = false
      }
    } else {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    document.documentElement.classList.toggle('dark', isDark)
  }, [])

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col overflow-x-clip bg-white dark:bg-slate-950 text-forest-950 dark:text-slate-100">
        {!isAdminRoute && <Navbar />}
        <main className={`flex-1 flex flex-col ${isAdminRoute || isHomeRoute ? '' : 'pt-20 lg:pt-24'}`}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/mountains" element={<Mountains />} />
            <Route path="/mountains/:id" element={<MountainDetail />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/hikers/:uid" element={<Profile />} />
            <Route path="/guides" element={<Guides />} />
            <Route path="/sponsors" element={<Sponsors />} />
            <Route path="/buy-me-a-coffee" element={<SupportSummitLog />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/login" element={<Navigate to="/" state={{ openLogin: true }} replace />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/guide-studio"
              element={
                <ProtectedRoute allowedRoles={['tourguide', 'admin']}>
                  <GuideStudio />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Suspense
                    fallback={
                      <div className="flex-1 flex items-center justify-center py-24 bg-slate-50 dark:bg-slate-950">
                        <div className="w-8 h-8 border-4 border-forest-200 border-t-sunrise-500 rounded-full animate-spin" />
                      </div>
                    }
                  >
                    <AdminDashboard />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route path="/me" element={<Navigate to="/profile" replace />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </main>
        {!isAdminRoute && <Footer />}
      </div>
      <LoginModal />
      {!isAdminRoute && <FloatingAIBot />}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
