import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'
import {
  getUser,
  createUser,
  updateUser,
  updateUserRole,
  getGuideApplicationByEmail,
  normalizeRole,
} from '../lib/firestore'

const AuthContext = createContext(null)

function formatAuthError(err) {
  const code = err?.code || ''
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Sign-in window was closed before completing. Please try again.'
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not yet authorized for Google Sign-In in your authentication settings.'
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while signing in. Please check your internet connection.'
  }
  return err?.message || 'Unable to sign in right now. Please try again.'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [guideApplication, setGuideApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [signingIn, setSigningIn] = useState(false)
  const [error, setError] = useState(null)
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const syncMapRef = useRef(new Map())

  const syncAuthenticatedUser = useCallback(async (firebaseUser) => {
    if (!firebaseUser) {
      setUser(null)
      setGuideApplication(null)
      return null
    }

    const uid = firebaseUser.uid
    if (syncMapRef.current.has(uid)) {
      return syncMapRef.current.get(uid)
    }

    const task = (async () => {
      const baseUser = {
        uid,
        displayName: firebaseUser.displayName || 'Climber',
        photoURL: firebaseUser.photoURL || '',
        email: firebaseUser.email || '',
        bio: '',
        role: 'hiker',
        totalKm: 0,
        highestElevation: 0,
        hikesCount: 0,
      }

      try {
        const [existing, emailApp] = await Promise.all([
          getUser(uid),
          firebaseUser.email ? getGuideApplicationByEmail(firebaseUser.email).catch(() => null) : null,
        ])
        setGuideApplication(emailApp || null)

        if (existing) {
          let resolvedRole = normalizeRole(existing.role)
          // Auto-upgrade to 'tourguide' once Superadmin confirms their Google email + FB match!
          if (resolvedRole === 'hiker' && emailApp?.status === 'approved') {
            resolvedRole = 'tourguide'
            await updateUserRole(uid, 'tourguide').catch(() => {})
          }

          const merged = {
            ...baseUser,
            ...existing,
            displayName: existing.displayName || baseUser.displayName,
            photoURL: existing.photoURL || baseUser.photoURL,
            email: existing.email || baseUser.email,
            role: resolvedRole,
          }
          setUser(merged)
          return merged
        }

        const created = await createUser(uid, {
          displayName: baseUser.displayName,
          photoURL: baseUser.photoURL,
          email: baseUser.email,
          bio: '',
        })
        const merged = {
          ...baseUser,
          ...created,
          role: normalizeRole(created.role),
        }
        setUser(merged)
        return merged
      } catch (dbErr) {
        console.warn('Profile sync warning:', dbErr)
        setUser((prev) => (prev?.uid === uid ? prev : baseUser))
        return baseUser
      } finally {
        syncMapRef.current.delete(uid)
      }
    })()

    syncMapRef.current.set(uid, task)
    return task
  }, [])

  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          return syncAuthenticatedUser(result.user)
        }
        return null
      })
      .catch((err) => {
        if (err) setError(formatAuthError(err))
      })

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        await syncAuthenticatedUser(firebaseUser)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [syncAuthenticatedUser])

  const loginWithGoogle = async () => {
    setError(null)
    setSigningIn(true)
    try {
      const result = await signInWithPopup(auth, googleProvider)
      return await syncAuthenticatedUser(result.user)
    } catch (err) {
      if (err?.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider)
        return null
      }
      const friendly = formatAuthError(err)
      setError(friendly)
      throw new Error(friendly)
    } finally {
      setSigningIn(false)
    }
  }

  const logout = async () => {
    setError(null)
    await signOut(auth)
    setUser(null)
    setGuideApplication(null)
  }

  const updateUserProfile = async (data) => {
    if (!user) return
    await updateUser(user.uid, data)
    if (data.displayName && auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: data.displayName })
    }
    setUser((prev) => (prev ? { ...prev, ...data } : prev))
  }

  const setMyRole = async (nextRole) => {
    if (!user) return
    const updatedRole = await updateUserRole(user.uid, nextRole)
    setUser((prev) => (prev ? { ...prev, role: updatedRole } : prev))
    return updatedRole
  }

  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return null
    return syncAuthenticatedUser(auth.currentUser)
  }, [syncAuthenticatedUser])

  const clearError = useCallback(() => setError(null), [])
  const openLoginModal = useCallback(() => setLoginModalOpen(true), [])
  const closeLoginModal = useCallback(() => setLoginModalOpen(false), [])

  const role = normalizeRole(user?.role)

  const value = {
    user,
    role,
    guideApplication,
    loading,
    signingIn,
    error,
    clearError,
    loginModalOpen,
    openLoginModal,
    closeLoginModal,
    loginWithGoogle,
    logout,
    updateUserProfile,
    setMyRole,
    refreshUser,
    isSuperAdmin: role === 'superadmin',
    isTourGuide: role === 'tourguide',
    isHiker: role === 'hiker',
    isAdmin: role === 'superadmin',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
