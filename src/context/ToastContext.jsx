import { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    container:
      'bg-white dark:bg-slate-900 border-emerald-500/40 shadow-emerald-950/10 dark:shadow-black/50',
    iconBox: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    title: 'Success',
  },
  error: {
    icon: AlertCircle,
    container:
      'bg-white dark:bg-slate-900 border-rose-500/40 shadow-rose-950/10 dark:shadow-black/50',
    iconBox: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    title: 'Action Failed',
  },
  info: {
    icon: Info,
    container:
      'bg-white dark:bg-slate-900 border-amber-500/40 shadow-amber-950/10 dark:shadow-black/50',
    iconBox: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    title: 'Notice',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idCounterRef = useRef(0)

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4500 }) => {
      if (!message) return
      const id = ++idCounterRef.current
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }])
      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }, duration)
      }
      return id
    },
    []
  )

  const api = useMemo(
    () => ({
      showToast,
      dismissToast,
      success: (message, title = 'Success') =>
        showToast({ type: 'success', title, message }),
      error: (message, title = 'Error') =>
        showToast({ type: 'error', title, message, duration: 6000 }),
      info: (message, title = 'Notice') =>
        showToast({ type: 'info', title, message }),
    }),
    [showToast, dismissToast]
  )

  return (
    <ToastContext.Provider value={api}>
      {children}

      {/* Floating Popup Toast Stack */}
      <div
        className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-[70] flex flex-col gap-2.5 pointer-events-none"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info
            const Icon = style.icon

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto rounded-2xl border p-4 shadow-2xl flex items-start gap-3 ${style.container}`}
                role="status"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.iconBox}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-sm font-bold text-forest-950 dark:text-slate-50">
                    {toast.title || style.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {toast.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  aria-label="Close notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return ctx
}
