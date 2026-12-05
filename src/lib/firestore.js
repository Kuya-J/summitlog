import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'

export const COLLECTIONS = {
  USERS: 'users',
  MOUNTAINS: 'mountains',
  HIKES: 'hikes',
  GUIDES: 'guides',
  GUIDE_APPLICATIONS: 'guideApplications',
  LEADERBOARDS: 'leaderboards',
  SPONSORS: 'sponsors',
}

export function normalizeRole(role) {
  if (role === 'admin') return 'admin'
  if (role === 'tourguide' || role === 'guide') return 'tourguide'
  return 'hiker'
}

export function normalizeEmailKey(email) {
  return String(email || '').trim().toLowerCase()
}

export function notifyDataUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('summitlog:data-updated'))
  }
}

export const convertTimestamps = (data) => {
  if (!data) return data
  const converted = { ...data }
  for (const key of Object.keys(converted)) {
    if (converted[key] instanceof Timestamp) {
      converted[key] = converted[key].toDate()
    }
  }
  return converted
}

// ===== TOUR GUIDE PRE-LOGIN EMAIL + FACEBOOK VERIFICATION =====
export const submitGuideVerificationRequest = async ({
  email,
  name,
  facebookUrl,
  mountain,
  notes,
}) => {
  const emailKey = normalizeEmailKey(email)
  if (!emailKey || !emailKey.includes('@')) {
    throw new Error('Please enter a valid Google email address.')
  }
  if (!facebookUrl || !facebookUrl.trim().startsWith('http')) {
    throw new Error('Please provide your Facebook Page or Personal Profile URL.')
  }

  const docRef = doc(db, COLLECTIONS.GUIDE_APPLICATIONS, emailKey)
  const existingSnap = await getDoc(docRef)
  if (existingSnap.exists() && existingSnap.data()?.status === 'approved') {
    return { id: emailKey, ...convertTimestamps(existingSnap.data()), alreadyApproved: true }
  }

  const payload = {
    email: emailKey,
    name: name?.trim() || 'Tour Guide Applicant',
    facebookUrl: facebookUrl.trim(),
    mountain: mountain?.trim() || '',
    notes: notes?.trim() || '',
    status: 'pending',
    submittedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(docRef, payload, { merge: true })
  notifyDataUpdated()
  return { id: emailKey, ...payload }
}

export const getGuideApplicationByEmail = async (email) => {
  const emailKey = normalizeEmailKey(email)
  if (!emailKey) return null
  const docRef = doc(db, COLLECTIONS.GUIDE_APPLICATIONS, emailKey)
  const snap = await getDoc(docRef)
  if (!snap.exists()) return null
  return { id: snap.id, ...convertTimestamps(snap.data()) }
}

export const getAllGuideApplicationsForAdmin = async () => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.GUIDE_APPLICATIONS))
  const order = { pending: 0, approved: 1, rejected: 2 }
  return snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .sort((a, b) => (order[a.status || 'pending'] ?? 0) - (order[b.status || 'pending'] ?? 0))
}

// Superadmin confirms (or pre-approves) a Tour Guide's email after matching their Facebook page!
export const reviewGuideEmailApplication = async (email, decision, extra = {}) => {
  const emailKey = normalizeEmailKey(email)
  if (!emailKey) throw new Error('Valid email is required.')

  const docRef = doc(db, COLLECTIONS.GUIDE_APPLICATIONS, emailKey)
  await setDoc(
    docRef,
    {
      email: emailKey,
      ...(extra.name ? { name: extra.name.trim() } : {}),
      ...(extra.facebookUrl ? { facebookUrl: extra.facebookUrl.trim() } : {}),
      ...(extra.mountain ? { mountain: extra.mountain.trim() } : {}),
      status: decision, // 'approved' | 'rejected'
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )

  // If a user with this Google email already exists in users (legacy field or private/info), sync their role immediately!
  const allUsersSnap = await getDocs(collection(db, COLLECTIONS.USERS))
  await Promise.all(
    allUsersSnap.docs.map(async (userDoc) => {
      const uData = userDoc.data()
      if (normalizeRole(uData?.role) === 'admin') return
      let docEmail = normalizeEmailKey(uData?.email)
      if (!docEmail) {
        try {
          const privSnap = await getDoc(doc(db, COLLECTIONS.USERS, userDoc.id, 'private', 'info'))
          if (privSnap.exists()) {
            docEmail = normalizeEmailKey(privSnap.data()?.email)
          }
        } catch {
          // Ignore unreadable private doc
        }
      }
      if (docEmail === emailKey) {
        await updateUserRole(userDoc.id, decision === 'approved' ? 'tourguide' : 'hiker')
      }
    })
  )

  notifyDataUpdated()
}

export const deleteGuideApplication = async (email) => {
  const emailKey = normalizeEmailKey(email)
  if (!emailKey) return
  await deleteDoc(doc(db, COLLECTIONS.GUIDE_APPLICATIONS, emailKey))
  notifyDataUpdated()
}

// ===== MOUNTAINS =====
export const getMountains = async () => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.MOUNTAINS))
  return snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .filter((m) => m.isActive !== false)
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
}

export const getMountain = async (mountainId) => {
  const docRef = doc(db, COLLECTIONS.MOUNTAINS, mountainId)
  const snapshot = await getDoc(docRef)
  if (!snapshot.exists()) return null
  return { id: snapshot.id, ...convertTimestamps(snapshot.data()) }
}

export const createMountain = async (mountainData) => {
  const slug =
    mountainData.id ||
    mountainData.name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  const docRef = slug
    ? doc(db, COLLECTIONS.MOUNTAINS, slug)
    : doc(collection(db, COLLECTIONS.MOUNTAINS))
  await setDoc(docRef, {
    ...mountainData,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  notifyDataUpdated()
  return docRef.id
}

export const updateMountain = async (mountainId, data) => {
  const docRef = doc(db, COLLECTIONS.MOUNTAINS, mountainId)
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
  notifyDataUpdated()
}

export const deleteMountain = async (mountainId) => {
  const docRef = doc(db, COLLECTIONS.MOUNTAINS, mountainId)
  await deleteDoc(docRef)
  notifyDataUpdated()
}

// ===== TOUR GUIDE SHOWCASE =====
const attachComputedRatings = async (guidesList) => {
  return Promise.all(
    guidesList.map(async (guide) => {
      try {
        const reviews = await getGuideReviews(guide.id)
        const reviewsCount = reviews.length
        const rating =
          reviewsCount > 0
            ? Number(
                (
                  reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewsCount
                ).toFixed(1)
              )
            : 0
        return { ...guide, rating, reviewsCount }
      } catch {
        return { ...guide, rating: 0, reviewsCount: 0 }
      }
    })
  )
}

export const getGuides = async () => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.GUIDES))
  const approved = snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .filter((g) => g.status === 'approved' || (!g.status && g.isFeatured === true))
  const withRatings = await attachComputedRatings(approved)
  return withRatings.sort((a, b) => (b.rating || 0) - (a.rating || 0))
}

export const getAllGuides = async () => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.GUIDES))
  const approved = snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .filter((g) => g.status === 'approved' || !g.status)
  const withRatings = await attachComputedRatings(approved)
  return withRatings.sort((a, b) => (b.rating || 0) - (a.rating || 0))
}

export const getGuidesByMountain = async (mountainId) => {
  const allApproved = await getAllGuides()
  return allApproved.filter((g) => g.mountainIds?.includes(mountainId))
}

export const getMyGuideShowcase = async (uid) => {
  const docRef = doc(db, COLLECTIONS.GUIDES, uid)
  const snapshot = await getDoc(docRef)
  if (!snapshot.exists()) return null
  return { id: snapshot.id, ...convertTimestamps(snapshot.data()) }
}

export const upsertMyGuideShowcase = async (uid, guideData) => {
  const docRef = doc(db, COLLECTIONS.GUIDES, uid)
  const existing = await getDoc(docRef)
  const prev = existing.exists() ? existing.data() : {}

  const payload = {
    uid,
    name: guideData.name?.trim() || 'Tour Guide',
    photoURL: guideData.photoURL?.trim() || prev.photoURL || '',
    bio: guideData.bio?.trim() || '',
    mountain: guideData.mountain?.trim() || '',
    mountainIds: Array.isArray(guideData.mountainIds) ? guideData.mountainIds : [],
    experience: Number(guideData.experience) || 1,
    specialties: Array.isArray(guideData.specialties) ? guideData.specialties : [],
    facebookUrl: guideData.facebookUrl?.trim() || '',
    phone: guideData.phone?.trim() || '',
    email: guideData.email?.trim() || '',
    rating: typeof prev.rating === 'number' ? prev.rating : 0,
    reviewsCount: typeof prev.reviewsCount === 'number' ? prev.reviewsCount : 0,
    status: 'pending',
    isFeatured: false,
    createdAt: prev.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(docRef, payload, { merge: true })
  notifyDataUpdated()
  return { id: uid, ...payload }
}

export const getAllGuidesForAdmin = async () => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.GUIDES))
  const statusOrder = { pending: 0, approved: 1, rejected: 2 }
  const list = snapshot.docs.map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
  const withRatings = await attachComputedRatings(list)
  return withRatings.sort(
    (a, b) => (statusOrder[a.status || 'approved'] ?? 1) - (statusOrder[b.status || 'approved'] ?? 1)
  )
}

export const reviewGuideShowcase = async (guideId, decision) => {
  const docRef = doc(db, COLLECTIONS.GUIDES, guideId)
  await updateDoc(docRef, {
    status: decision,
    isFeatured: decision === 'approved',
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  notifyDataUpdated()
}

export const deleteGuide = async (guideId) => {
  const docRef = doc(db, COLLECTIONS.GUIDES, guideId)
  await deleteDoc(docRef)
  notifyDataUpdated()
}

// ===== REAL HIKER GUIDE REVIEWS & RATINGS =====
export const getGuideReviews = async (guideId) => {
  if (!guideId) return []
  const reviewsRef = collection(db, COLLECTIONS.GUIDES, guideId, 'reviews')
  const snapshot = await getDocs(reviewsRef)
  return snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .sort((a, b) => {
      const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0
      const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0
      return timeB - timeA
    })
}

export const recalculateGuideRating = async (guideId) => {
  const reviews = await getGuideReviews(guideId)
  const reviewsCount = reviews.length
  const rating =
    reviewsCount > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewsCount
          ).toFixed(1)
        )
      : 0

  notifyDataUpdated()
  return { rating, reviewsCount, reviews }
}

export const submitGuideReview = async (guideId, reviewer, { rating, comment = '' }) => {
  if (!guideId || !reviewer?.uid) {
    throw new Error('Please sign in to submit a rating.')
  }
  if (guideId === reviewer.uid) {
    throw new Error('You cannot rate your own Tour Guide profile.')
  }
  const numericRating = Math.round(Number(rating))
  if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new Error('Please choose a star rating from 1 to 5.')
  }

  const reviewRef = doc(db, COLLECTIONS.GUIDES, guideId, 'reviews', reviewer.uid)
  const existing = await getDoc(reviewRef)
  await setDoc(
    reviewRef,
    {
      uid: reviewer.uid,
      userName: reviewer.displayName || 'Hiker',
      userPhoto: reviewer.photoURL || '',
      rating: numericRating,
      comment: String(comment || '').trim().slice(0, 300),
      createdAt: existing.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )

  return recalculateGuideRating(guideId)
}

export const deleteGuideReview = async (guideId, reviewerUid) => {
  if (!guideId || !reviewerUid) return { rating: 0, reviewsCount: 0, reviews: [] }
  await deleteDoc(doc(db, COLLECTIONS.GUIDES, guideId, 'reviews', reviewerUid))
  return recalculateGuideRating(guideId)
}

// ===== USERS & ROLES =====
export const getUser = async (uid) => {
  const docRef = doc(db, COLLECTIONS.USERS, uid)
  const snapshot = await getDoc(docRef)
  if (!snapshot.exists()) return null
  const data = convertTimestamps(snapshot.data())
  return { id: snapshot.id, ...data, role: normalizeRole(data.role) }
}

export const createUser = async (uid, userData) => {
  const userEmail = normalizeEmailKey(userData.email)

  // Check if this Google email was already confirmed as a Tour Guide by Admin!
  let confirmedGuide = false
  if (userEmail) {
    try {
      const guideApp = await getGuideApplicationByEmail(userEmail)
      confirmedGuide = guideApp?.status === 'approved'
    } catch {
      confirmedGuide = false
    }
  }

  const initialRole = confirmedGuide ? 'tourguide' : 'hiker'

  const docRef = doc(db, COLLECTIONS.USERS, uid)
  const payload = {
    uid,
    displayName: userData.displayName || 'Hiker',
    photoURL: userData.photoURL || '',
    bio: userData.bio || '',
    role: initialRole,
    totalKm: 0,
    totalMasl: 0,
    highestElevation: 0,
    hikesCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  await setDoc(docRef, payload, { merge: true })

  // Store email privately in users/{uid}/private/info so public visitors cannot scrape emails
  if (userEmail) {
    try {
      await setDoc(
        doc(db, COLLECTIONS.USERS, uid, 'private', 'info'),
        { email: userEmail, updatedAt: serverTimestamp() },
        { merge: true }
      )
    } catch {
      // Best-effort private email sync
    }
  }
  return { ...payload, email: userEmail || userData.email || '' }
}

export const updateUser = async (uid, data) => {
  const docRef = doc(db, COLLECTIONS.USERS, uid)
  await setDoc(
    docRef,
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
  notifyDataUpdated()
}

export const getAllUsers = async () => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.USERS))
  const list = await Promise.all(
    snapshot.docs.map(async (d) => {
      const data = convertTimestamps(d.data())
      let email = data.email || ''
      if (!email) {
        try {
          const privSnap = await getDoc(doc(db, COLLECTIONS.USERS, d.id, 'private', 'info'))
          if (privSnap.exists()) {
            email = privSnap.data()?.email || ''
          }
        } catch {
          // Ignore when caller is not authorized to read private info
        }
      }
      return { id: d.id, uid: d.id, ...data, email, role: normalizeRole(data.role) }
    })
  )
  return list.sort((a, b) => (a.displayName || '').localeCompare(b.displayName || ''))
}

export const updateUserBadges = async (uid, badges = []) => {
  const cleanBadges = Array.from(
    new Set((Array.isArray(badges) ? badges : []).map((b) => String(b).trim()).filter(Boolean))
  )
  const userRef = doc(db, COLLECTIONS.USERS, uid)
  await setDoc(
    userRef,
    {
      badges: cleanBadges,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
  notifyDataUpdated()
  return cleanBadges
}

export const updateUserRole = async (uid, newRole) => {
  const normalized = normalizeRole(newRole)
  const userRef = doc(db, COLLECTIONS.USERS, uid)
  await setDoc(
    userRef,
    {
      role: normalized,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )

  try {
    const lbRef = doc(db, COLLECTIONS.LEADERBOARDS, 'all', 'entries', uid)
    const lbSnap = await getDoc(lbRef)
    if (lbSnap.exists()) {
      await setDoc(lbRef, { role: normalized, updatedAt: serverTimestamp() }, { merge: true })
    }
  } catch {
    // Ignore when non-superadmin syncs own confirmed guide role
  }
  notifyDataUpdated()
  return normalized
}

// ===== ANTI-CHEAT CLIMB LOGS & VERIFIED LEADERBOARD =====
export function validateClimbAntiCheat(climbInput, selectedMountain, existingUserHikes = []) {
  const distanceKm = Number(climbInput.distanceKm) || 0
  const maxElevation = Number(climbInput.maxElevation) || 0
  const durationHours = Number(climbInput.durationHours) || 0
  const today = new Date().toISOString().slice(0, 10)

  if (!climbInput.date || climbInput.date > today) {
    return 'Climb date cannot be in the future.'
  }
  if (!climbInput.proofUrl || !climbInput.proofUrl.trim().startsWith('http')) {
    return 'Please attach a valid Proof Link (Facebook climb post, Strava activity, or summit photo URL) for verification.'
  }
  if (distanceKm < 0.5 || distanceKm > 120) {
    return 'Trail distance must be between 0.5 km and 120 km for a single climb log.'
  }
  if (durationHours < 0.5 || durationHours > 168) {
    return 'Climb duration must be between 0.5 hours and 168 hours.'
  }

  // Pace check: > 12 km/h sustained mountain hiking speed is flagged/blocked as unrealistic
  const avgSpeedKmh = distanceKm / durationHours
  if (avgSpeedKmh > 12) {
    return `Unrealistic mountain pace (${avgSpeedKmh.toFixed(1)} km/h). Please check your distance and duration.`
  }

  // Summit cap check: cannot log higher than mountain's actual summit (+50m GPS tolerance)
  if (selectedMountain?.elevation && maxElevation > selectedMountain.elevation + 50) {
    return `Max elevation (${maxElevation} masl) exceeds ${selectedMountain.name}'s summit (${selectedMountain.elevation} masl).`
  }

  // Duplicate same-day mountain submission check
  const duplicate = existingUserHikes.some(
    (h) =>
      h.mountainId === climbInput.mountainId &&
      h.date === climbInput.date &&
      h.status !== 'rejected'
  )
  if (duplicate) {
    return `You already submitted a climb for ${selectedMountain?.name || 'this mountain'} on ${climbInput.date}.`
  }

  return null
}

export const getUserHikes = async (uid, { approvedOnly = false } = {}) => {
  const constraints = [where('uid', '==', uid)]
  if (approvedOnly) {
    constraints.push(where('status', '==', 'approved'))
  }
  const q = query(collection(db, COLLECTIONS.HIKES), ...constraints)
  const snapshot = await getDocs(q)
  return snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
}

export const getAllHikesForAdmin = async () => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.HIKES))
  const order = { pending: 0, approved: 1, rejected: 2 }
  return snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .sort((a, b) => {
      const sDiff = (order[a.status || 'pending'] ?? 0) - (order[b.status || 'pending'] ?? 0)
      if (sDiff !== 0) return sDiff
      return String(b.date || '').localeCompare(String(a.date || ''))
    })
}

// Only Superadmin-approved climbs showcase on the Home page!
export const getRecentCommunityClimbs = async (limitCount = 6) => {
  const q = query(collection(db, COLLECTIONS.HIKES), where('status', '==', 'approved'))
  const snapshot = await getDocs(q)
  return snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .sort((a, b) => {
      const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : 0
      const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : 0
      if (bTime !== aTime) return bTime - aTime
      return String(b.date || '').localeCompare(String(a.date || ''))
    })
    .slice(0, limitCount)
}

// Hikers & Tour Guides submit climbs as 'pending' with proofUrl & trailName for anti-cheat review!
// (If the Superadmin logs their own climb, it can be approved directly.)
export const submitClimbLog = async (user, climbInput) => {
  const uid = user.uid
  const userRole = normalizeRole(user.role)
  const isAdminUser = userRole === 'admin'
  const distanceKm = Number(climbInput.distanceKm) || 0
  const maxElevation = Number(climbInput.maxElevation) || 0
  const durationHours = Number(climbInput.durationHours) || 1
  const avgPaceKmh = Number((distanceKm / durationHours).toFixed(2))

  const hikeRef = doc(collection(db, COLLECTIONS.HIKES))
  const initialStatus = isAdminUser ? 'approved' : 'pending'

  const hikePayload = {
    uid,
    userId: uid,
    userName: user.displayName || 'Climber',
    userPhoto: user.photoURL || '',
    userRole,
    mountainId: climbInput.mountainId,
    mountainName: climbInput.mountainName,
    trailName: climbInput.trailName?.trim() || '',
    proofUrl: climbInput.proofUrl?.trim() || '',
    companionGuide: climbInput.companionGuide?.trim() || '',
    distanceKm,
    maxElevation,
    durationHours,
    avgPaceKmh,
    date: climbInput.date,
    notes: climbInput.notes?.trim() || '',
    status: initialStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(hikeRef, hikePayload)

  if (isSuper) {
    await recalculateUserAndLeaderboard(uid, climbInput.mountainId)
  }

  notifyDataUpdated()
  return {
    hike: { id: hikeRef.id, ...hikePayload },
    status: initialStatus,
  }
}

// Backward-compatible alias
export const logClimbAndSyncLeaderboard = submitClimbLog

// Superadmin approves or rejects a climb after inspecting proofUrl & pace!
export const reviewClimbAsSuperAdmin = async (hike, decision) => {
  const hikeRef = doc(db, COLLECTIONS.HIKES, hike.id)
  await updateDoc(hikeRef, {
    status: decision, // 'approved' | 'rejected'
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  if (hike.uid) {
    await recalculateUserAndLeaderboard(hike.uid, hike.mountainId)
  }
  notifyDataUpdated()
}

export const deleteHikeAsAdmin = async (hikeId, uid = null, mountainId = null) => {
  await deleteDoc(doc(db, COLLECTIONS.HIKES, hikeId))
  if (uid) {
    await recalculateUserAndLeaderboard(uid, mountainId)
  } else {
    await recalculateLeaderboard('all')
  }
  notifyDataUpdated()
}

function computeUniqueTotalMasl(approvedHikes = []) {
  const uniquePeaks = new Map()
  for (const h of approvedHikes) {
    const key = String(h.mountainId || h.mountainName || h.id || '').trim().toLowerCase()
    if (!key) continue
    const masl = Number(h.maxElevation) || 0
    uniquePeaks.set(key, Math.max(uniquePeaks.get(key) || 0, masl))
  }
  let sum = 0
  for (const masl of uniquePeaks.values()) sum += masl
  return Math.round(sum)
}

export const recalculateUserAndLeaderboard = async (uid, mountainId = null) => {
  const userHikes = await getUserHikes(uid)
  const approved = userHikes.filter((h) => h.status === 'approved')
  const userProfile = await getUser(uid)

  const totalKm = Number(
    approved.reduce((sum, h) => sum + (Number(h.distanceKm) || 0), 0).toFixed(1)
  )
  const highestElevation = approved.reduce(
    (max, h) => Math.max(max, Number(h.maxElevation) || 0),
    0
  )
  const totalMasl = computeUniqueTotalMasl(approved)
  const hikesCount = approved.length
  const role = normalizeRole(userProfile?.role || approved[0]?.userRole || 'hiker')
  const displayName = userProfile?.displayName || approved[0]?.userName || 'Climber'
  const photoURL = userProfile?.photoURL || approved[0]?.userPhoto || ''

  await setDoc(
    doc(db, COLLECTIONS.USERS, uid),
    {
      totalKm,
      highestElevation,
      totalMasl,
      hikesCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )

  const globalEntryRef = doc(db, COLLECTIONS.LEADERBOARDS, 'all', 'entries', uid)
  if (hikesCount > 0) {
    await setDoc(
      globalEntryRef,
      {
        displayName,
        photoURL,
        role,
        totalKm,
        highestElevation,
        totalMasl,
        hikesCount,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )
  } else {
    await deleteDoc(globalEntryRef).catch(() => {})
  }

  if (mountainId) {
    const mtnApproved = approved.filter((h) => h.mountainId === mountainId)
    const mtnRef = doc(db, COLLECTIONS.LEADERBOARDS, mountainId, 'entries', uid)
    if (mtnApproved.length > 0) {
      const mtnMasl = computeUniqueTotalMasl(mtnApproved)
      await setDoc(
        mtnRef,
        {
          displayName,
          photoURL,
          role,
          totalKm: Number(
            mtnApproved.reduce((s, h) => s + (Number(h.distanceKm) || 0), 0).toFixed(1)
          ),
          highestElevation: mtnApproved.reduce(
            (m, h) => Math.max(m, Number(h.maxElevation) || 0),
            0
          ),
          totalMasl: mtnMasl,
          hikesCount: mtnApproved.length,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )
    } else {
      await deleteDoc(mtnRef).catch(() => {})
    }
  }
}

export const getLeaderboard = async (
  mountainId = 'all',
  metric = 'totalMasl',
  limitCount = 20
) => {
  const leaderboardId = mountainId || 'all'
  const snapshot = await getDocs(
    collection(db, COLLECTIONS.LEADERBOARDS, leaderboardId, 'entries')
  )
  let entries = snapshot.docs.map((d) => {
    const data = convertTimestamps(d.data())
    const highestElevation = Number(data.highestElevation) || 0
    return {
      uid: d.id,
      ...data,
      highestElevation,
      totalMasl: Number(data.totalMasl ?? highestElevation) || 0,
      role: normalizeRole(data.role),
    }
  })

  // If global leaderboard has no aggregated entries yet, derive from Firebase users with logged stats
  if (entries.length === 0 && leaderboardId === 'all') {
    const usersSnap = await getDocs(collection(db, COLLECTIONS.USERS))
    entries = usersSnap.docs
      .map((d) => {
        const data = convertTimestamps(d.data())
        const highestElevation = Number(data.highestElevation) || 0
        return {
          uid: d.id,
          displayName: data.displayName || 'Climber',
          photoURL: data.photoURL || '',
          role: normalizeRole(data.role),
          totalKm: Number(data.totalKm) || 0,
          highestElevation,
          totalMasl: Number(data.totalMasl ?? highestElevation) || 0,
          hikesCount: Number(data.hikesCount) || 0,
          location: data.location || '',
        }
      })
      .filter((u) => u.totalMasl > 0 || u.highestElevation > 0 || u.hikesCount > 0 || u.totalKm > 0)
  }

  const sorted = entries.sort((a, b) => {
    const primary = (Number(b[metric]) || 0) - (Number(a[metric]) || 0)
    if (primary !== 0) return primary
    // Tie-breaker: most verified climbs, then highest single peak
    const climbsDiff = (Number(b.hikesCount) || 0) - (Number(a.hikesCount) || 0)
    if (climbsDiff !== 0) return climbsDiff
    return (Number(b.highestElevation) || 0) - (Number(a.highestElevation) || 0)
  })

  const sliced = limitCount > 0 ? sorted.slice(0, limitCount) : sorted
  return sliced.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }))
}

export const getCommunityHikers = async (limitCount = 12) => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.USERS))
  return snapshot.docs
    .map((d) => {
      const data = convertTimestamps(d.data())
      return {
        uid: d.id,
        ...data,
        role: normalizeRole(data.role),
        totalKm: Number(data.totalKm) || 0,
        highestElevation: Number(data.highestElevation) || 0,
        hikesCount: Number(data.hikesCount) || 0,
      }
    })
    .sort((a, b) => {
      if (b.totalKm !== a.totalKm) return b.totalKm - a.totalKm
      if (b.hikesCount !== a.hikesCount) return b.hikesCount - a.hikesCount
      return (a.displayName || '').localeCompare(b.displayName || '')
    })
    .slice(0, limitCount)
}

export const getCommunityStats = async () => {
  const [mountainsSnap, usersSnap, hikesSnap] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.MOUNTAINS)),
    getDocs(collection(db, COLLECTIONS.USERS)),
    getDocs(query(collection(db, COLLECTIONS.HIKES), where('status', '==', 'approved'))),
  ])

  const mountainsCount = mountainsSnap.docs.filter((d) => d.data()?.isActive !== false).length
  const usersList = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
  const hikersCount = usersList.filter((u) => u.role === 'hiker').length
  const guidesCount = usersList.filter(
    (u) => u.role === 'tourguide' || u.role === 'guide'
  ).length
  const totalMembersCount = usersList.length

  const approvedHikes = hikesSnap.docs
    .map((d) => d.data())
    .filter((h) => h?.status === 'approved')

  const totalKmFromHikes = approvedHikes.reduce(
    (sum, h) => sum + (Number(h?.distanceKm) || 0),
    0
  )
  const totalKmFromUsers = usersList.reduce(
    (sum, u) => sum + (Number(u?.totalKm) || 0),
    0
  )
  const totalKm = Math.round(Math.max(totalKmFromHikes, totalKmFromUsers))

  // Sum unique-peak masl per hiker so repeat climbs on the same mountain don't inflate elevation
  const hikesByUser = new Map()
  for (const h of approvedHikes) {
    const uidKey = h?.uid || h?.userId || 'unknown'
    if (!hikesByUser.has(uidKey)) hikesByUser.set(uidKey, [])
    hikesByUser.get(uidKey).push(h)
  }
  let totalMaslFromHikes = 0
  for (const list of hikesByUser.values()) {
    totalMaslFromHikes += computeUniqueTotalMasl(list)
  }
  const totalMaslFromUsers = usersList.reduce(
    (sum, u) => sum + (Number((u?.totalMasl ?? u?.highestElevation) || 0)),
    0
  )
  const totalMasl = Math.round(Math.max(totalMaslFromHikes, totalMaslFromUsers))

  return {
    mountainsCount,
    totalKm,
    totalMasl,
    hikersCount,
    totalMembersCount,
    guidesCount,
    approvedClimbsCount: approvedHikes.length,
  }
}

export const recalculateLeaderboard = async (mountainId = 'all') => {
  const leaderboardId = mountainId || 'all'
  const snapshot = await getDocs(collection(db, COLLECTIONS.HIKES))
  const hikes = snapshot.docs
    .map((d) => ({ id: d.id, ...convertTimestamps(d.data()) }))
    .filter(
      (h) =>
        h.status === 'approved' &&
        (leaderboardId === 'all' || h.mountainId === leaderboardId)
    )

  const userStats = {}
  const userHikeLists = {}
  for (const hike of hikes) {
    if (!userStats[hike.uid]) {
      const u = await getUser(hike.uid)
      userStats[hike.uid] = {
        displayName: u?.displayName || hike.userName || 'Climber',
        photoURL: u?.photoURL || hike.userPhoto || '',
        role: normalizeRole(u?.role || hike.userRole),
        totalKm: 0,
        highestElevation: 0,
        totalMasl: 0,
        hikesCount: 0,
      }
      userHikeLists[hike.uid] = []
    }
    userHikeLists[hike.uid].push(hike)
    userStats[hike.uid].totalKm = Number(
      (userStats[hike.uid].totalKm + (Number(hike.distanceKm) || 0)).toFixed(1)
    )
    userStats[hike.uid].highestElevation = Math.max(
      userStats[hike.uid].highestElevation,
      Number(hike.maxElevation) || 0
    )
    userStats[hike.uid].hikesCount += 1
  }

  const batch = writeBatch(db)
  for (const [uid, stats] of Object.entries(userStats)) {
    stats.totalMasl = computeUniqueTotalMasl(userHikeLists[uid])
    const docRef = doc(db, COLLECTIONS.LEADERBOARDS, leaderboardId, 'entries', uid)
    batch.set(docRef, { ...stats, updatedAt: serverTimestamp() }, { merge: true })
  }
  await batch.commit()
  notifyDataUpdated()
}

// ===== COMMUNITY SPONSORS (ADMIN-MANAGED + COFFEE SPONSOR STICKER HOLDERS) =====
export const getSponsors = async () => {
  const [sponsorsSnap, usersSnap] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.SPONSORS)).catch(() => ({ docs: [] })),
    getDocs(collection(db, COLLECTIONS.USERS)),
  ])

  const sponsorDocs = sponsorsSnap.docs.map((d) => ({
    id: d.id,
    ...convertTimestamps(d.data()),
  }))

  const coffeeUsers = usersSnap.docs
    .map((d) => ({ id: d.id, uid: d.id, ...convertTimestamps(d.data()) }))
    .filter((u) => Array.isArray(u.badges) && u.badges.includes('coffee-sponsor'))

  const coffeeUserMap = new Map(coffeeUsers.map((u) => [u.uid, u]))
  const matchedUids = new Set()
  const merged = []

  // Include sponsor docs (for linked users, only keep if they still hold the coffee-sponsor sticker)
  for (const s of sponsorDocs) {
    if (s.uid) {
      const u = coffeeUserMap.get(s.uid)
      if (!u) continue
      matchedUids.add(s.uid)
      merged.push({
        ...s,
        uid: u.uid,
        name: s.name || u.displayName || 'Coffee Sponsor',
        photoURL: u.photoURL || s.photoURL || '',
      })
    } else {
      merged.push(s)
    }
  }

  // Include any user awarded the coffee-sponsor sticker even without a separate sponsor doc
  for (const u of coffeeUsers) {
    if (matchedUids.has(u.uid)) continue
    merged.push({
      id: `user-${u.uid}`,
      uid: u.uid,
      name: u.displayName || 'Coffee Sponsor',
      photoURL: u.photoURL || '',
      amount: 0,
      note: '',
      date: '',
      fromBadgeOnly: true,
    })
  }

  return merged.sort((a, b) => {
    const amtDiff = (Number(b.amount) || 0) - (Number(a.amount) || 0)
    if (amtDiff !== 0) return amtDiff
    return String(a.name || '').localeCompare(String(b.name || ''))
  })
}

export const createSponsor = async (sponsorData) => {
  const sponsorRef = doc(collection(db, COLLECTIONS.SPONSORS))
  const uid = String(sponsorData.uid || '').trim()
  const amount = Math.max(0, Number(sponsorData.amount) || 0)

  const payload = {
    uid,
    name: String(sponsorData.name || 'Community Sponsor').trim(),
    photoURL: String(sponsorData.photoURL || '').trim(),
    amount,
    note: String(sponsorData.note || '').trim(),
    date: sponsorData.date || new Date().toISOString().slice(0, 10),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(sponsorRef, payload)

  // Automatically grant the Coffee Sponsor sticker when linked to a registered user
  if (uid) {
    try {
      const existingUser = await getUser(uid)
      const prevBadges = Array.isArray(existingUser?.badges) ? existingUser.badges : []
      if (!prevBadges.includes('coffee-sponsor')) {
        await updateUserBadges(uid, [...prevBadges, 'coffee-sponsor'])
      }
    } catch {
      // Ignore badge sync errors so sponsor record still succeeds
    }
  }

  notifyDataUpdated()
  return { id: sponsorRef.id, ...payload }
}

export const updateSponsor = async (sponsorId, sponsorData) => {
  const sponsorRef = doc(db, COLLECTIONS.SPONSORS, sponsorId)
  const uid = String(sponsorData.uid || '').trim()
  const amount = Math.max(0, Number(sponsorData.amount) || 0)

  const payload = {
    uid,
    name: String(sponsorData.name || 'Community Sponsor').trim(),
    photoURL: String(sponsorData.photoURL || '').trim(),
    amount,
    note: String(sponsorData.note || '').trim(),
    date: sponsorData.date || new Date().toISOString().slice(0, 10),
    updatedAt: serverTimestamp(),
  }

  await setDoc(sponsorRef, payload, { merge: true })

  if (uid) {
    try {
      const existingUser = await getUser(uid)
      const prevBadges = Array.isArray(existingUser?.badges) ? existingUser.badges : []
      if (!prevBadges.includes('coffee-sponsor')) {
        await updateUserBadges(uid, [...prevBadges, 'coffee-sponsor'])
      }
    } catch {
      // Ignore badge sync errors
    }
  }

  notifyDataUpdated()
  return { id: sponsorId, ...payload }
}

export const deleteSponsor = async (sponsorId) => {
  await deleteDoc(doc(db, COLLECTIONS.SPONSORS, sponsorId))
  notifyDataUpdated()
}
