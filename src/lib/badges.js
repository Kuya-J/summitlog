import {
  Mountain,
  Compass,
  Trophy,
  CloudSun,
  Award,
  ShieldCheck,
  Coffee,
  Sparkles,
  HeartHandshake,
  Map,
} from 'lucide-react'

/**
 * Special collectible stickers that can be awarded by the Superadmin
 * (e.g., when a hiker sponsors SummitLog via Buy Me a Coffee, joins early, or advocates LNT).
 */
export const SPECIAL_COLLECTIBLE_BADGES = [
  {
    id: 'coffee-sponsor',
    name: 'Coffee Sponsor',
    requirement: 'Page sponsor',
    description: 'Supported SummitLog via Buy Me a Coffee',
    icon: Coffee,
    gradient: 'from-amber-400 via-orange-500 to-amber-600',
    glow: 'shadow-amber-500/40',
    tilt: '-rotate-1',
    isSpecial: true,
  },
  {
    id: 'founding-climber',
    name: 'Founding Hiker',
    requirement: 'Early member',
    description: 'Early community pioneer on SummitLog',
    icon: Sparkles,
    gradient: 'from-rose-500 via-pink-500 to-fuchsia-600',
    glow: 'shadow-rose-500/35',
    tilt: 'rotate-1',
    isSpecial: true,
  },
  {
    id: 'trail-guardian',
    name: 'Trail Guardian',
    requirement: 'LNT advocate',
    description: 'Recognized for Leave No Trace stewardship',
    icon: HeartHandshake,
    gradient: 'from-emerald-500 via-green-500 to-teal-600',
    glow: 'shadow-emerald-500/35',
    tilt: '-rotate-1',
    isSpecial: true,
  },
  {
    id: 'tri-island',
    name: 'Tri-Island',
    requirement: 'Luz · Vis · Min',
    description: 'Summited peaks in Luzon, Visayas, and Mindanao',
    icon: Map,
    gradient: 'from-violet-500 via-indigo-500 to-blue-600',
    glow: 'shadow-indigo-500/35',
    tilt: 'rotate-1',
    isSpecial: true,
  },
]

/**
 * Compute earned & collectible hiker stickers from climbs, peaks, role, and admin-awarded badges.
 */
export function getHikerBadges({
  highestElevation = 0,
  verifiedCount = 0,
  uniqueMountainsCount = 0,
  role = 'hiker',
  customBadges = [],
} = {}) {
  const masl = Number(highestElevation) || 0
  const climbs = Number(verifiedCount) || 0
  const uniquePeaks = Number(uniqueMountainsCount) || 0
  const awardedSet = new Set(Array.isArray(customBadges) ? customBadges : [])

  const milestoneBadges = [
    {
      id: 'first-summit',
      name: 'First Summit',
      requirement: '1+ climb',
      icon: Mountain,
      unlocked: climbs >= 1,
      gradient: 'from-emerald-500 via-teal-500 to-emerald-600',
      glow: 'shadow-emerald-500/30',
      tilt: '-rotate-1',
    },
    {
      id: 'peak-explorer',
      name: 'Peak Explorer',
      requirement: '3+ peaks',
      icon: Compass,
      unlocked: uniquePeaks >= 3,
      gradient: 'from-sky-500 via-cyan-500 to-blue-600',
      glow: 'shadow-sky-500/30',
      tilt: 'rotate-1',
    },
    {
      id: 'high-altitude',
      name: 'High Altitude',
      requirement: '1,500+ masl',
      icon: CloudSun,
      unlocked: masl >= 1500,
      gradient: 'from-indigo-500 via-violet-500 to-purple-600',
      glow: 'shadow-indigo-500/30',
      tilt: '-rotate-1',
    },
    {
      id: 'cloud-walker',
      name: 'Cloud Walker',
      requirement: '2,500+ masl',
      icon: Award,
      unlocked: masl >= 2500,
      gradient: 'from-amber-400 via-amber-500 to-orange-600',
      glow: 'shadow-amber-500/35',
      tilt: 'rotate-1',
    },
    {
      id: 'peak-collector',
      name: 'Summit Legend',
      requirement: '5+ climbs',
      icon: Trophy,
      unlocked: climbs >= 5,
      gradient: 'from-fuchsia-500 via-purple-500 to-indigo-600',
      glow: 'shadow-fuchsia-500/30',
      tilt: '-rotate-1',
    },
  ]

  const specialBadges = SPECIAL_COLLECTIBLE_BADGES.map((b) => ({
    ...b,
    unlocked: awardedSet.has(b.id),
  }))

  const roleBadges =
    role === 'tourguide'
      ? [
          {
            id: 'certified-guide',
            name: 'Certified Guide',
            requirement: 'Local expert',
            icon: ShieldCheck,
            unlocked: true,
            gradient: 'from-emerald-500 via-forest-600 to-teal-600',
            glow: 'shadow-emerald-500/35',
            tilt: '-rotate-1',
            isSpecial: true,
          },
        ]
      : []

  // Show unlocked special & role stickers first, then earned milestones, then locked collectibles
  const all = [...roleBadges, ...specialBadges, ...milestoneBadges]
  return [...all.filter((b) => b.unlocked), ...all.filter((b) => !b.unlocked)]
}
