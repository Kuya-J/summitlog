import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'

export default function LoginModal() {
  const {
    user,
    loginWithGoogle,
    signingIn,
    error,
    clearError,
    loginModalOpen,
    closeLoginModal,
  } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (loginModalOpen) clearError?.()
  }, [loginModalOpen, clearError])

  useEffect(() => {
    if (loginModalOpen && user) {
      closeLoginModal()
    }
  }, [loginModalOpen, user, closeLoginModal])

  const handleLogin = async () => {
    try {
      const signedInUser = await loginWithGoogle()
      if (!signedInUser) return
      closeLoginModal()
      if (signedInUser.role === 'superadmin') {
        navigate('/admin')
      } else if (signedInUser.role === 'tourguide') {
        navigate('/guide-studio')
      } else {
        navigate('/profile')
      }
    } catch {
      // Error is displayed inside the modal via AuthContext.error
    }
  }

  return (
    <AnimatePresence>
      {loginModalOpen && (
        <motion.div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeLoginModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
        >
          <motion.div
            className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-8 text-center"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeLoginModal}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close sign in dialog"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src="/favicon.svg"
              alt="SummitLog logo"
              className="w-16 h-16 rounded-2xl object-contain mx-auto mb-4"
            />
            <h2
              id="login-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-forest-950 dark:text-slate-50 mb-1"
            >
              Welcome to SummitLog
            </h2>

            <p className="text-sm text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">
              Sign in with Google to log climbs, track your peaks, and compete on leaderboards.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 text-left">
                {error}
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center gap-3"
              onClick={handleLogin}
              loading={signingIn}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </Button>

            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              By continuing, you agree to our{' '}
              <Link
                to="/privacy-policy"
                onClick={closeLoginModal}
                className="text-sunrise-600 dark:text-sunrise-400 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
