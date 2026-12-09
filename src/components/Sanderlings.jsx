import { motion, useReducedMotion } from 'framer-motion'

const BLUSH = '#e0a39a'
const SAND = '#e4cf9a'

// One sanderling facing right; the second is this mirrored.
// Each stroke draws in order: outline, wing, legs, then the eye dots in.
const BIRD = {
  outline:
    'M112,53 L101,49 C99,40 90,37 84,42 C79,46 80,52 74,56 C66,60 52,62 36,66 C44,70 54,76 68,77 C82,78 94,72 99,63 C100,58 100,55 101,53 L112,53',
  wing: 'M84,64 C74,60 62,61 52,64 L43,66',
  legs: ['M71,77 L73,97 L79,98 M73,97 L67,98', 'M80,76 L84,96 L90,97 M84,96 L79,98'],
}
// Closed, smiling eye over where the eye dot sits
const HAPPY_EYE = 'M90.6,47.4 Q93,44.4 95.4,47.4'

const HEART = 'M120,36 C112,30 109,22 114,19 C117,17 120,19 120,23 C120,19 123,17 126,19 C131,22 128,30 120,36'
const SHORE = 'M18,100 C70,97 120,102 170,99 C190,98 208,99 222,98'

// Little hearts that float up around the big one once the birds are drawn:
// where each is centered, its size, and when it goes
const FLOATERS = [
  { cx: 102, cy: 27, scale: 0.4, at: 5.0 },
  { cx: 138, cy: 25, scale: 0.32, at: 5.4 },
  { cx: 126, cy: 15, scale: 0.26, at: 5.9 },
]
const HEART_CENTER = [120, 27]

// After the drawing, the birds get a moment together; SCENE_SECONDS is when that settles
// (both are seconds after `delay`, at pace 1)
export const DRAW_SECONDS = 4.6
export const SCENE_SECONDS = 7

function Bird({ mirror, start, love, draw }) {
  const { at, pace, instant } = draw
  const t = (offset, duration) => ({ delay: start + offset, duration, ease: 'easeInOut' })
  // a one-off move `offset` seconds into the love beat
  const beat = (offset, duration, extra) => ({ delay: at(love + offset), duration: duration * pace, ease: 'easeInOut', ...extra })
  const play = (keyframes) => (instant ? undefined : keyframes)

  return (
    <g transform={mirror ? 'translate(235,0) scale(-1,1)' : 'translate(5,0)'}>
      {/* a happy little hop while the wings flap */}
      <motion.g animate={play({ y: [0, -4, 0, -3, 0] })} transition={beat(0, 0.8)}>
        {/* lean in until their beaks meet, and stay there */}
        {/* framer ignores style.transformOrigin on SVG; originX/Y are fractions of the group's bounding box */}
        <motion.g
          initial={instant ? false : { rotate: 0 }}
          animate={{ rotate: 4 }}
          transition={beat(1.1, 0.9)}
          style={{ originX: 0.5, originY: 1 }}
        >
          <motion.path d={BIRD.outline} {...draw(t(0, 1.8))} />
          {/* wing flaps from the shoulder, which is the right end of the stroke */}
          <motion.g animate={play({ rotate: [0, 30, 6, 26, 0] })} transition={beat(0, 0.8)} style={{ originX: 1, originY: 0.55 }}>
            <motion.path d={BIRD.wing} {...draw(t(1.5, 0.7))} />
          </motion.g>
          {BIRD.legs.map((d, i) => (
            <motion.path key={d} d={d} strokeWidth="1.3" {...draw(t(1.9 + i * 0.25, 0.5))} />
          ))}
          {/* the eye dots in, then shuts into a happy ^ (animating r and opacity, not transforms, so it stays put) */}
          <motion.circle
            cx="93"
            cy="46.5"
            fill="currentColor"
            stroke="none"
            initial={instant ? false : { r: 0, opacity: 1 }}
            animate={{ r: 1.4, opacity: 0 }}
            transition={{
              r: { delay: at(start + 2.4), duration: 0.3 * pace },
              opacity: { delay: at(love + 0.9), duration: 0.12 },
            }}
          />
          <motion.path
            d={HAPPY_EYE}
            strokeWidth="1.3"
            initial={instant ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={beat(1, 0.25, { opacity: { delay: at(love + 1), duration: 0.01 } })}
          />
        </motion.g>
      </motion.g>
    </g>
  )
}

export default function Sanderlings({ delay = 0, pace = 1, className = '' }) {
  const instant = useReducedMotion()

  // Shared props for a self-drawing stroke; `pace` scales the whole timeline
  // (delays are relative to `delay`, which is not scaled)
  const at = (seconds) => delay + (seconds - delay) * pace
  const draw = ({ delay: start, duration, ...rest }) => {
    const d = at(start)
    return {
      initial: instant ? false : { pathLength: 0, opacity: 0 },
      animate: { pathLength: 1, opacity: 1 },
      transition: { ...rest, delay: d, duration: duration * pace, opacity: { delay: d, duration: 0.01 } },
    }
  }
  draw.instant = instant
  draw.pace = pace
  draw.at = at

  return (
    <svg
      viewBox="0 0 240 110"
      className={`text-sea-700 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Two sanderlings on the shore with a heart between them"
    >
      <motion.path d={SHORE} stroke={SAND} strokeWidth="1.2" {...draw({ delay, duration: 1.6, ease: 'easeInOut' })} />

      <Bird start={delay + 0.3} love={delay + DRAW_SECONDS + 0.1} draw={draw} />
      <Bird mirror start={delay + 0.9} love={delay + DRAW_SECONDS + 0.4} draw={draw} />

      <motion.g
        animate={instant ? undefined : { scale: [1, 1.12, 1, 1.08, 1] }}
        transition={{ delay: at(delay + DRAW_SECONDS), duration: 1.2, repeat: Infinity, repeatDelay: 2.2 }}
      >
        <motion.path d={HEART} stroke={BLUSH} strokeWidth="1.8" {...draw({ delay: delay + 3.6, duration: 1, ease: 'easeInOut' })} />
      </motion.g>

      {!instant &&
        FLOATERS.map(({ cx, cy, scale, at: floatAt }) => (
          <motion.g
            key={floatAt}
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], y: -14 }}
            transition={{ delay: at(delay + floatAt), duration: 1.6 * pace, ease: 'easeOut' }}
          >
            <g transform={`translate(${cx - HEART_CENTER[0] * scale},${cy - HEART_CENTER[1] * scale}) scale(${scale})`}>
              <path d={HEART} fill={BLUSH} stroke="none" />
            </g>
          </motion.g>
        ))}
    </svg>
  )
}
