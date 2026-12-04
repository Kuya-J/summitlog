import { useEffect, useRef, useState } from 'react'
import { useIntersectionObserver } from '../../hooks/useScrollParallax'

export default function AnimatedCounter({ value, duration = 2000, decimals = 0, prefix = '', suffix = '', className = '' }) {
  const [displayValue, setDisplayValue] = useState(0)
  const [hasAnimated, setHasAnimated] = useState(false)
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.5 })
  const frameRef = useRef(null)

  useEffect(() => {
    if (!isVisible || hasAnimated) return

    const startTime = performance.now()
    const startValue = 0
    const endValue = value

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easedProgress = 1 - Math.pow(1 - progress, 3) // easeOutCubic
      const currentValue = startValue + (endValue - startValue) * easedProgress

      setDisplayValue(currentValue)

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      } else {
        setDisplayValue(endValue)
        setHasAnimated(true)
      }
    }

    frameRef.current = requestAnimationFrame(animate)

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [isVisible, hasAnimated, value, duration])

  useEffect(() => {
    if (hasAnimated && displayValue !== value) {
      setDisplayValue(value)
    }
  }, [value, hasAnimated, displayValue])

  const formattedValue = displayValue.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return (
    <span ref={ref} className={`font-heading font-bold text-3xl sm:text-4xl lg:text-5xl tabular-nums ${className}`}>
      {prefix}{formattedValue}{suffix}
    </span>
  )
}