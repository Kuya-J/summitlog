import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, role, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-24 bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4 text-forest-600 dark:text-forest-400">
          <div className="w-8 h-8 border-4 border-forest-200 border-t-sunrise-500 rounded-full animate-spin" />
          <p className="text-sm font-medium">Restoring session...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" state={{ openLogin: true, from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/404" replace />
  }

  return children
}
