import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { OUTLINE, STROKES, VIEWBOX } from './writtenNamesData'

const START = 0.35 // seconds after the hero appears
const PEN_SPEED = 800 // units per second (the name is ~690 units wide)
const PEN_LIFT = 0.08 // pause between strokes
const PEN_WIDTH = 13 // wide enough to cover the thickest downstrokes

// Each stroke starts when the previous one finishes, so it reads as one hand writing continuously
const TIMINGS = (() => {
  let at = START
  return STROKES.map(({ length }) => {
    const duration = Math.max(0.12, length / PEN_SPEED)
    const timing = { delay: at, duration }
    at += duration + PEN_LIFT
    return timing
  })
})()

// "Ava & Kennion" written out by hand: the real letters (OUTLINE) show only where an invisible pen
// has passed, and the pen follows each letter's strokes in writing order (loops, crossings, the i's dot).
// Sized in em like text, so it scales with the heading's font size.
export default function WrittenNames({ className = '' }) {
  const id = useId().replace(/:/g, '')
  const still = useReducedMotion()
  // once written, show the letters unmasked so any sliver the pen's path misses is filled in
  const [done, setDone] = useState(false)
  const showAll = still || done

  return (
    <svg viewBox={VIEWBOX} className={`h-[0.9em] w-auto overflow-visible ${className}`} aria-hidden="true">
      <defs>
        {/* the sea-blue gradient of the heading text; phones use one solid color instead (.written-ink) */}
        <linearGradient id={`${id}-ink`} gradientUnits="userSpaceOnUse" x1="0" y1="-74" x2="688" y2="11">
          <stop offset="0%" style={{ stopColor: 'rgb(var(--sea-700))' }} />
          <stop offset="45%" style={{ stopColor: 'rgb(var(--sea-500))' }} />
          <stop offset="100%" style={{ stopColor: 'rgb(var(--sea-400))' }} />
        </linearGradient>
        {!showAll && (
          <mask id={`${id}-pen`} maskUnits="userSpaceOnUse" x="-20" y="-100" width="740" height="130">
            {STROKES.map(({ d, length }, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="#fff"
                strokeWidth={PEN_WIDTH}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={length}
                initial={{ strokeDashoffset: length }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ ...TIMINGS[i], ease: [0.35, 0.05, 0.6, 1] }}
                onAnimationComplete={i === STROKES.length - 1 ? () => setDone(true) : undefined}
              />
            ))}
          </mask>
        )}
      </defs>
      <path className="written-ink" d={OUTLINE} fill={`url(#${id}-ink)`} mask={showAll ? undefined : `url(#${id}-pen)`} />
    </svg>
  )
}
