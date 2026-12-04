<<<<<<< HEAD
You are a senior full-stack React engineer and award-level web designer. Build a
responsive, high-end, parallax-scrolling website for mountain hikers in the Philippines
(starting with Mt. Apo, Davao). Stack: React + Firebase.

## PRODUCT GOAL
Hikers sign in with Google, log their climbs, and compete on leaderboards per mountain
and overall (by total km and highest elevation climbed). The homepage showcases all
available mountains, the top hikers, and top tour guides.

## TECH STACK
- React 18 + Vite, React Router
- Tailwind CSS
- Framer Motion (scroll-linked parallax, reveal animations, page transitions)
- Lenis (smooth scrolling)
- Firebase: Authentication (Google provider), Firestore, Storage, Hosting
- lucide-react icons
- No other heavy UI kits

## PAGES
1. Home (/)
   - Hero banner: full-viewport, multi-layer parallax mountain scene (sky, far ridge,
     mid ridge, foreground, fog/cloud layers moving at different speeds), headline,
     CTA buttons ("Explore Mountains", "Join with Google"), animated scroll indicator.
   - Mountains section: horizontally scrollable or grid cards with image, name, location,
     elevation (masl), difficulty, avg. hike duration. Hover tilt/zoom, staggered reveal.
   - Leaderboard section: tabs per mountain (All, Mt. Apo, ...) and metric toggle
     (Total KM / Highest Elevation). Top 3 podium with animated avatars and counters,
     ranks 4-10 in a list. Animated rank transitions when switching tabs.
   - Top Tour Guides section: cards with photo, name, specialties, mountains covered,
     rating, and a "Message on Facebook" button linking to their FB page/profile.
   - Stats strip: animated counters (total hikers, total km logged, mountains).
   - Footer.
2. Mountain Detail (/mountains/:id): parallax cover, key facts, trails, tips, tour guides
   for that mountain, and that mountain's own leaderboard.
3. Leaderboard (/leaderboard): full ranked table with filters (mountain, month, year,
   metric), search by hiker name, and pagination or infinite scroll.
4. User Page (/me, protected): profile (Google photo and name, editable bio), personal
   stats (total km, highest elevation, mountains climbed, rank), badges/achievements,
   hike history timeline, and an "Add Hike" modal/form.
5. Public Hiker Profile (/hikers/:uid): read-only version of the user page.
6. Login: Google sign-in button in the navbar plus a modal. After login, redirect to /me.
7. Admin (/admin, role-protected): manage mountains, tour guides, and verify or reject
   submitted hikes.

## "ADD HIKE" FLOW
Fields: mountain (select), date, distance in km, max elevation reached (masl), duration,
optional photo proof, optional notes. New hikes are saved with status "pending". Admin
approves or rejects, and only "approved" hikes count in leaderboards.

## FIRESTORE DATA STRUCTURE
users/{uid}
  displayName, photoURL, email, bio, role ("user" | "admin"),
  totalKm, highestElevation, hikesCount, createdAt
mountains/{mountainId}
  name, location, elevation, difficulty, description, coverImage, avgDurationHours,
  trails[], isActive
hikes/{hikeId}
  uid, mountainId, date, distanceKm, maxElevation, durationMinutes,
  photoUrl, notes, status ("pending"|"approved"|"rejected"), createdAt
guides/{guideId}
  name, photoUrl, bio, specialties[], mountainIds[], rating,
  facebookUrl, contactNo, isFeatured
leaderboards/{mountainId_or_all}/entries/{uid}
  displayName, photoURL, totalKm, highestElevation, hikesCount, updatedAt
  (aggregated copy for fast reads; update when a hike is approved, ideally via a
  Cloud Function or an admin-approval transaction)

## FACEBOOK TOUR GUIDES
Do NOT scrape Facebook. Guides are curated by the admin and stored in Firestore with their
Facebook URL. Show the Facebook link button and optional embedded FB Page plugin only on
the guide detail view.

## SECURITY RULES (write firestore.rules and storage.rules)
- Anyone can read mountains, guides, leaderboards, and public profiles.
- Users can create and edit only their own profile; they cannot change their own role or
  stats.
- Users can create hikes only for their own uid with status "pending"; only admins can
  change status.
- Only admins can write mountains and guides.
- Storage: users upload only to their own folder, with file size and image type limits.

## DESIGN DIRECTION (modern, high-end)
- Mood: cinematic outdoor/adventure, premium editorial feel. Deep forest green and slate
  base, warm sunrise orange accent, off-white text.
- Large display typography (e.g. Playfair Display or Clash Display for headings,
  Inter for body).
- Parallax: multi-layer hero, scroll-linked image translate/scale on section covers,
  sticky sections, text reveal on scroll, a subtle scroll progress bar.
- Glassmorphism navbar that changes style on scroll.
- Micro-interactions: magnetic buttons, card tilt, animated underline links, cursor
  glow on desktop.
- Skeleton loaders, smooth route transitions, dark mode toggle.
- Respect prefers-reduced-motion: disable parallax and heavy animation in that case.

## RESPONSIVENESS
- Mobile-first. Breakpoints for phone, tablet, laptop, and large desktop.
- Navbar becomes an animated full-screen menu on mobile.
- Reduce or simplify parallax layers on mobile for performance.
- Images responsive with srcset and lazy loading. No horizontal scroll at any width.
- Target Lighthouse performance 85+ on mobile.

## PROJECT STRUCTURE
src/
  main.jsx, App.jsx, routes.jsx
  lib/            firebase.js, firestore helpers
  context/        AuthContext.jsx
  hooks/          useAuth, useLeaderboard, useMountains, useGuides, useScrollParallax
  components/
    layout/       Navbar, Footer, PageTransition
    home/         HeroParallax, MountainsSection, LeaderboardSection, GuidesSection, StatsStrip
    leaderboard/  Podium, RankRow, LeaderboardFilters
    mountains/    MountainCard
    guides/       GuideCard
    user/         ProfileHeader, StatsGrid, HikeTimeline, AddHikeModal
    ui/           Button, Modal, Tabs, Skeleton, AnimatedCounter
  pages/          Home, MountainDetail, Leaderboard, UserPage, HikerProfile, Admin, NotFound
  styles/         index.css (Tailwind layers, CSS variables)
firestore.rules, storage.rules, firebase.json, .env.example

## RULES
- Clean, modular code; one component per file; no component over ~200 lines.
- Keep Firebase config in .env (VITE_ prefix) and never commit it.
- Include seed data (Mt. Apo and 4-5 other Philippine mountains, sample hikers, 3 sample
  guides) with a seed script or JSON.
- Handle loading, empty, and error states everywhere.
- Accessible: semantic HTML, alt text, keyboard focus states, sufficient contrast.

## DELIVERY ORDER
1. Project setup, Tailwind, Firebase init, folder structure.
2. Auth (Google login) and protected routes.
3. Design system (colors, fonts, ui components).
4. Home page with the parallax hero and sections using seed data.
5. Firestore integration for mountains, guides, and leaderboards.
6. User page and the Add Hike flow.
7. Admin approval and leaderboard aggregation.
8. Security rules, performance pass, deploy to Firebase Hosting.
Confirm each step runs before moving to the next.
=======
# summitlog
>>>>>>> 47945a3220d55a6cb05b470a8e3ff56fdd45c962
