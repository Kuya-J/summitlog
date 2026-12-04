import { Link } from 'react-router-dom'
import { ArrowLeft, Shield } from 'lucide-react'

const LAST_UPDATED = 'December 2026'

export default function PrivacyPolicy() {
  return (
    <div className="flex-1 bg-slate-50/70 dark:bg-slate-950 text-forest-950 dark:text-slate-100 py-12 lg:py-16">
      <div className="section-container max-w-4xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-sunrise-600 dark:hover:text-sunrise-400 mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <div className="card p-8 sm:p-12">
          <div className="flex items-center gap-3.5 mb-3">
            <div className="p-3 bg-sunrise-500/10 border border-sunrise-500/20 rounded-2xl">
              <Shield className="h-7 w-7 text-sunrise-500" aria-hidden="true" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-forest-950 dark:text-slate-50">
              Privacy Policy
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-10">
            Last updated: {LAST_UPDATED}
          </p>

          <div className="space-y-8 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            <section>
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                1. Information We Collect
              </h2>
              <p className="mb-3">
                SummitLog collects only the information needed to provide climb tracking, leaderboards, and guide showcases:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Account Information:</strong> Your sign-in email address, display name, role badge, and profile photo.
                </li>
                <li>
                  <strong>Climbing Data:</strong> Logged climbs including mountain name, trail distance, elevation reached, date, and optional trail notes.
                </li>
                <li>
                  <strong>Tour Guide Showcase Data:</strong> Voluntary profile details submitted by Tour Guides (covered mountains, experience, specialties, and public contact links) for Superadmin review.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                2. How We Use Your Information
              </h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>Operate and improve the SummitLog community platform</li>
                <li>Compute and display verified hiker and tour guide leaderboards</li>
                <li>Display approved Tour Guide showcases on the Home and Guides pages</li>
                <li>Maintain platform security, moderation, and role-based access control</li>
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                3. Data Storage & Security
              </h2>
              <p className="mb-3">
                Your data is stored on encrypted cloud database and cloud media storage infrastructure using TLS encryption in transit and encryption at rest.
              </p>
              <p className="mb-3">
                <strong>Media Storage:</strong> Uploaded profile and climb images are isolated in per-user directories with strict file-type and file-size validation.
              </p>
              <p>
                <strong>Cloud Database:</strong> User profiles, climb records, tour guide showcases, and leaderboard entries are protected by strict role-based access control (`hiker`, `tourguide`, and `superadmin`).
              </p>
            </section>

            <section>
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                4. Data Sharing
              </h2>
              <p className="mb-3">
                SummitLog never sells, rents, or trades your personal information. Data is shared only in these limited cases:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Infrastructure & Sign-In Providers:</strong> Trusted cloud hosting, database, storage, and OAuth authentication providers strictly required to run the service.
                </li>
                <li>
                  <strong>Public Community Views:</strong> Your display name, avatar, role badge, and logged climb stats appear on public leaderboards, and approved Tour Guide cards display the contact links you choose to share.
                </li>
                <li>
                  <strong>Legal Compliance:</strong> When required by applicable law or lawful request.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                5. Your Rights
              </h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>Access and review your profile and logged climbs at any time</li>
                <li>Update your profile information or Tour Guide showcase details</li>
                <li>Request removal of your climb logs or full account deletion</li>
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                6. Cookies & Sessions
              </h2>
              <p>
                SummitLog uses essential browser storage and session tokens solely to keep you signed in and remember your display preferences (such as dark mode).
              </p>
            </section>

            <section>
              <h2 className="font-heading text-xl font-bold text-forest-950 dark:text-slate-50 mb-3">
                7. Contact Us
              </h2>
              <p>
                Questions or data requests can be sent to{' '}
                <a
                  href="mailto:support@summitlog.ph"
                  className="text-sunrise-600 dark:text-sunrise-400 font-medium hover:underline"
                >
                  support@summitlog.ph
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
