const { onDocumentUpdated } = require('firebase-functions/v2/firestore')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')

initializeApp()

const db = getFirestore()
const COLLECTIONS = {
  USERS: 'users',
  HIKES: 'hikes',
  LEADERBOARDS: 'leaderboards',
}

// ── Helper: recompute a user's stats from all their approved hikes ──
async function recomputeUserStats(uid) {
  const hikesSnap = await db
    .collection(COLLECTIONS.HIKES)
    .where('uid', '==', uid)
    .where('status', '==', 'approved')
    .get()

  let totalKm = 0
  let highestElevation = 0
  let hikesCount = 0

  hikesSnap.forEach((doc) => {
    const h = doc.data()
    totalKm += h.distanceKm || 0
    highestElevation = Math.max(highestElevation, h.maxElevation || 0)
    hikesCount += 1
  })

  const userRef = db.collection(COLLECTIONS.USERS).doc(uid)
  await userRef.update({
    totalKm,
    highestElevation,
    hikesCount,
    updatedAt: new Date(),
  })

  return { totalKm, highestElevation, hikesCount }
}

// ── Helper: recompute a leaderboard entry for a user ──
async function recomputeLeaderboardEntry(uid, stats) {
  const userDoc = await db.collection(COLLECTIONS.USERS).doc(uid).get()
  if (!userDoc.exists) return null

  const userData = userDoc.data()
  const entryRef = db
    .collection(COLLECTIONS.LEADERBOARDS)
    .doc('all')
    .collection('entries')
    .doc(uid)

  await entryRef.set(
    {
      uid,
      displayName: userData.displayName || '',
      photoURL: userData.photoURL || '',
      totalKm: stats.totalKm,
      highestElevation: stats.highestElevation,
      hikesCount: stats.hikesCount,
      updatedAt: new Date(),
    },
    { merge: true }
  )

  return entryRef
}

// ── Trigger: when a hike is approved/rejected, update user stats + leaderboard ──
exports.onHikeStatusUpdated = onDocumentUpdated('hikes/{hikeId}', async (event) => {
  const before = event.data.before.data()
  const after = event.data.after.data()

  // Only act when status actually changed
  if (before.status === after.status) {
    return null
  }

  const uid = after.uid

  // Recompute that user's aggregate stats from all approved hikes
  const stats = await recomputeUserStats(uid)

  // Update the global leaderboard entry
  await recomputeLeaderboardEntry(uid, stats)

  console.log(
    `Hike ${event.params.hikeId}: status ${before.status} -> ${after.status}; user ${uid} stats recomputed:`,
    stats
  )

  return null
})
