import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { couple } from '../data/content'
import Sanderlings, { DRAW_SECONDS, SCENE_SECONDS } from './Sanderlings'

const START = 0.2
const PACE = 0.7
const HOLD = 0.2 // beat after the birds settle before the site comes in

// Full-screen loading animation: the sanderlings draw themselves, have a little moment, then it fades away.
// Waits for both the animation and the web fonts, so the site never flashes in unstyled.
export default function Loader({ onDone }) {
  const reduceMotion = useReducedMotion()
  const drawnAt = reduceMotion ? 0.8 : START + SCENE_SECONDS * PACE + HOLD

  useEffect(() => {
    const root = document.documentElement
    root.style.overflow = 'hidden'

    let cancelled = false
    const drawn = new Promise((resolve) => setTimeout(resolve, drawnAt * 1000))
    // don't let a slow font server hold the site hostage
    const fontsOrTimeout = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, (drawnAt + 2) * 1000)),
    ])
    Promise.all([drawn, fontsOrTimeout]).then(() => !cancelled && onDone())

    return () => {
      cancelled = true
      root.style.overflow = ''
    }
  }, [drawnAt, onDone])

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-sand-50 px-6"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: 'easeInOut' }}
      role="status"
      aria-label="Loading"
    >
      <Sanderlings delay={START} pace={PACE} className="w-[min(88vw,340px)] sm:w-[480px] h-auto" />
      <motion.p
        className="font-script text-4xl sm:text-6xl mt-6 gradient-sea-text"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: START + (DRAW_SECONDS - 1) * PACE, duration: 0.8, ease: 'easeOut' }}
      >
        {couple.partnerOne} &amp; {couple.partnerTwo}
      </motion.p>
    </motion.div>
  )
}
