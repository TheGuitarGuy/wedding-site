import { motion, useReducedMotion } from 'framer-motion'

// The sanderling who answers questions in the chat, drawn facing left (toward what it's saying).
// Its moods are CSS animations, keyed off the bird--<mood> class in index.css:
//   idle, arriving (runs), hello (flaps), listening (leans in), thinking (tilts its head), talking (beak moves), sad (droops)
export function Bird({ mood = 'idle', className = '', viewBox = '0 0 100 92' }) {
  return (
    <svg
      viewBox={viewBox}
      className={`bird bird--${mood} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className="bird-leg bird-leg--far" opacity="0.7">
        <path d="M59,64 L61,76 L58,87 M51.5,88 L58,87 L61,88" />
      </g>
      <g className="bird-leg bird-leg--near">
        <path d="M50,65 L52,76 L49,87 M42.5,88 L49,87 L52,88" />
      </g>

      <g className="bird-body">
        {/* white belly, then the sandy back over it */}
        <path d="M22,36 C20,54 33,68 52,68 C68,68 80,59 95,49 C82,46 70,36 56,33 C48,31 44,27 40,20 Z" fill="#fffdf8" />
        <path d="M41,22 C44,29 49,31 56,33 C70,36 82,46 95,49 C84,55 72,57 62,54 C50,51 42,44 38,32 Z" fill="#cdb48c" stroke="none" />
        <g className="bird-wing">
          <path d="M45,41 C54,37 68,41 85,51 C72,58 53,59 45,41 Z" fill="#a98d68" />
          <path d="M55,46 C59,50 63,52 68,53 M63,45.5 C67,48.5 71,50 76,50.5" stroke="#f3e6cd" strokeWidth="1.4" />
        </g>

        <g className="bird-head">
          <g className="bird-beak--lower">
            <path d="M19,31 L5,34.5 L19,34.5 Z" fill="currentColor" strokeWidth="1" />
          </g>
          <path d="M19,28.5 L3,33 L19,32.5 Z" fill="currentColor" strokeWidth="1" />
          <circle cx="31" cy="27" r="14" fill="#fffdf8" stroke="none" />
          {/* sandy cap */}
          <path d="M18.2,22 C20,16 25,13 31,13 C39,13 45,19 45,27 C45,31 44,34 42,36 C40,28 32,21 18.2,22 Z" fill="#cdb48c" stroke="none" />
          {/* outline left open at the neck, so the head can tilt without showing a seam */}
          <path d="M22,37.7 A14,14 0 1 1 43.5,33.5" />
          <ellipse cx="29" cy="34" rx="3.2" ry="2" fill="#e0a39a" opacity="0.75" stroke="none" />
          <g className="bird-eye">
            <circle cx="25.5" cy="27.5" r="2.5" fill="#1c2f38" stroke="none" />
            <circle cx="24.7" cy="26.6" r="0.8" fill="#fff" stroke="none" />
          </g>
          <path className="bird-brow" d="M22.5,22.5 L28.5,20.5" strokeWidth="1.5" />
        </g>
      </g>
    </svg>
  )
}

// One lap up the beach and back as the chat opens: a wave washes in and the bird runs from it, then
// chases it back out. The rest of the time they both stay put.
export const LAP_SECONDS = 2.8
const LAP = { duration: LAP_SECONDS, times: [0, 0.1, 0.45, 0.55, 0.9, 1], ease: 'easeInOut' }
const SETTLE = { type: 'spring', stiffness: 160, damping: 22 }
const RUN = 112 // px

// The strip of beach along the top of the chat window
export function ChatShore({ mood }) {
  const still = useReducedMotion()
  const running = mood === 'arriving' && !still
  const transition = running ? LAP : SETTLE

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-x-0 bottom-0 h-5 bg-[#efe0bd] dark:bg-[rgb(var(--swell-3))]" />
      <motion.svg
        viewBox="0 0 240 20"
        className="absolute bottom-0 -right-[196px] w-[240px] h-5"
        initial={false}
        animate={{ x: running ? [0, 0, -RUN, -RUN, 0, 0] : 0 }}
        transition={transition}
      >
        <path d="M0,20 C8,12 14,7 26,7 C38,7 42,3 56,3 C76,3 84,6 100,5 C140,3 190,5 240,4 L240,20 Z" className="fill-sea-300" />
        <path d="M0,20 C8,12 14,7 26,7 C38,7 42,3 56,3 C76,3 84,6 100,5 C140,3 190,5 240,4" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" className="dark:opacity-50" />
      </motion.svg>
      <motion.div
        className="absolute bottom-[5px] right-9 w-[84px]"
        initial={false}
        animate={{ x: running ? [0, 0, -RUN, -RUN, 0, 0] : 0, scaleX: running ? [1, 1, 1, -1, -1, 1] : 1 }}
        transition={transition}
      >
        <Bird mood={mood} className="block w-full h-auto text-[#34444c] dark:text-[#9fb4bd]" />
      </motion.div>
    </div>
  )
}
