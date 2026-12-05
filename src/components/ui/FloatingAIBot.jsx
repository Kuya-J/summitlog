import { useState, useEffect, useRef } from 'react'
import { X, Sparkles } from 'lucide-react'

function AliveBotIcon({ eyeOffset = { x: 0, y: 0 }, className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      {/* Antenna */}
      <line
        x1="18"
        y1="5.5"
        x2="18"
        y2="9.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="4.2" r="2.2" fill="#fdba8c" />

      {/* Side Ears */}
      <rect x="3" y="15.5" width="3" height="7" rx="1.5" fill="currentColor" opacity="0.85" />
      <rect x="30" y="15.5" width="3" height="7" rx="1.5" fill="currentColor" opacity="0.85" />

      {/* Bot Head */}
      <rect
        x="6.5"
        y="9.5"
        width="23"
        height="19.5"
        rx="6.5"
        fill="currentColor"
      />

      {/* Face Visor */}
      <rect
        x="9.5"
        y="13"
        width="17"
        height="10.5"
        rx="4"
        fill="#0b110e"
        opacity="0.85"
      />

      {/* Animated Blinking + Looking Eyes */}
      <g className="ai-eye-blink">
        <g
          style={{
            transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
            transition: 'transform 140ms ease-out',
          }}
        >
          <circle cx="14.2" cy="18.2" r="2.1" fill="#ffffff" />
          <circle cx="14.7" cy="17.7" r="0.7" fill="#fdba8c" />
          <circle cx="21.8" cy="18.2" r="2.1" fill="#ffffff" />
          <circle cx="22.3" cy="17.7" r="0.7" fill="#fdba8c" />
        </g>
      </g>

      {/* Friendly Smile */}
      <path
        d="M15.2 25.4C16.2 26.4 19.8 26.4 20.8 25.4"
        stroke="#0b110e"
        strokeOpacity="0.65"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function FloatingAIBot() {
  const [open, setOpen] = useState(false)
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 })
  const containerRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleKey)
    }
  }, [open])

  // Follow cursor smoothly with eyes + gentle idle glance when no mouse moves
  useEffect(() => {
    let lastMove = 0
    const handleMouseMove = (e) => {
      if (!buttonRef.current) return
      lastMove = Date.now()
      const rect = buttonRef.current.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx)
      const dist = Math.min(1, Math.hypot(e.clientX - cx, e.clientY - cy) / 240)
      setEyeOffset({
        x: Number((Math.cos(angle) * 2.1 * dist).toFixed(2)),
        y: Number((Math.sin(angle) * 1.5 * dist).toFixed(2)),
      })
    }

    const idleLooks = [
      { x: 0, y: 0 },
      { x: -1.8, y: -0.4 },
      { x: 1.8, y: -0.4 },
      { x: 0, y: -1.1 },
      { x: -1.2, y: 0.6 },
    ]
    let step = 0
    const idleTimer = setInterval(() => {
      if (Date.now() - lastMove > 3500) {
        step = (step + 1) % idleLooks.length
        setEyeOffset(idleLooks[step])
      }
    }, 2400)

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      clearInterval(idleTimer)
    }
  }, [])

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Under Development Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="SummitLog AI Trail Assistant"
          className="w-72 sm:w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-slide-up"
        >
          <div className="px-4 py-3 bg-forest-700 dark:bg-sunrise-500 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <AliveBotIcon eyeOffset={eyeOffset} className="w-6 h-6" />
              </span>
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold leading-tight truncate">
                  SummitLog AI
                </p>
                <p className="text-[10px] text-white/80 leading-tight">
                  Trail Assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI assistant"
              className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-5 text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sunrise-500/10 text-sunrise-600 dark:text-sunrise-400 text-[11px] font-semibold">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Under Development</span>
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Our AI Trail Assistant is currently under development. Soon you’ll be able to ask about Philippine peaks, gear checklists, and climb planning right here.
            </p>
          </div>
        </div>
      )}

      {/* Bouncing Floating Bot Button */}
      <div className={`relative ${open ? '' : 'ai-bot-bounce'}`}>
        {!open && (
          <span
            className="pointer-events-none absolute inset-0 rounded-full bg-forest-500/30 dark:bg-sunrise-400/35 animate-ping"
            style={{ animationDuration: '2.8s' }}
            aria-hidden="true"
          />
        )}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close SummitLog AI' : 'Open SummitLog AI'}
          title="SummitLog AI (Under Development)"
          className="relative w-14 h-14 rounded-full bg-forest-700 hover:bg-forest-800 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 text-white shadow-xl shadow-forest-950/30 dark:shadow-sunrise-500/35 flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-forest-600 dark:focus-visible:ring-sunrise-400"
        >
          {open ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <AliveBotIcon eyeOffset={eyeOffset} className="w-8 h-8" />
          )}
        </button>
      </div>
    </div>
  )
}
