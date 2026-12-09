import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { playlistUrl } from '../data/content'
import { soundCloudSrc, useSoundCloud, useNeedleDrop, NEEDLE_LEAD } from './musicPlayers'

export default function PlaylistRecord() {
  const iframeRef = useRef(null)
  const music = useSoundCloud(iframeRef)
  const needle = useNeedleDrop()
  // the record spins and the tonearm drops on the tap itself, before the music comes in
  const [starting, setStarting] = useState(false)
  const startTimer = useRef(null)
  const playing = music.playing
  const armDown = starting || playing

  useEffect(() => {
    if (playing) setStarting(false)
  }, [playing])

  useEffect(() => () => clearTimeout(startTimer.current), [])

  const toggle = () => {
    clearTimeout(startTimer.current)
    if (armDown) {
      setStarting(false)
      needle.fadeOut(0.3)
      music.pause()
      return
    }
    setStarting(true)
    needle.drop()
    startTimer.current = setTimeout(() => {
      music.play()
      // if the widget never starts (blocked or offline), lift the arm back up
      startTimer.current = setTimeout(() => setStarting(false), 8000)
    }, NEEDLE_LEAD * 1000)
  }

  return (
    <div className="flex flex-col items-center select-none">
      {/* hidden SoundCloud widget that actually plays the set */}
      <iframe
        ref={iframeRef}
        src={soundCloudSrc(playlistUrl)}
        title="Wedding playlist player"
        allow="autoplay; encrypted-media"
        className="fixed top-0 -left-[9999px] w-[300px] h-[166px] opacity-0 pointer-events-none"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="relative w-[var(--record)] h-[var(--record)] mx-auto">

        {/* Handwritten note */}
        <svg className="record-note absolute inset-0 z-30 pointer-events-none overflow-visible" viewBox="0 0 300 300" aria-hidden="true">
          <text x="-58" y="0" fill="rgba(41,107,132,0.85)" fontSize="18" fontFamily="'Bradley Hand','Segoe Print','Comic Sans MS',cursive" fontStyle="italic" transform="rotate(-6 -58 0)">
            Some of our favorite songs
          </text>
          <motion.g
            initial={{ opacity: 1 }}
            animate={{ opacity: [1, 0, 1, 0, 1] }}
            transition={{ duration: 1.5, delay: 3.5, repeat: Infinity, repeatDelay: 5 }}
          >
            <path d="M 0 45 C 45 55, 90 80, 138 138" fill="none" stroke="rgba(69,168,199,0.85)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 126 135 L 138 138 L 135 126" fill="none" stroke="rgba(69,168,199,0.85)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </svg>

        {/* Record */}
        <div className="absolute inset-0 z-10 record-shadow">
          <div
            className={`absolute inset-0 cursor-pointer vinyl-spin ${armDown ? 'is-playing' : ''}`}
            onClick={toggle}
            title={armDown ? 'Pause' : 'Play'}
          >
            <svg viewBox="0 0 300 300" width="100%" height="100%" aria-hidden="true">
              <defs>
                <radialGradient id="vinylSheenWed" cx="35%" cy="28%" r="70%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
                  <stop offset="40%" stopColor="rgba(255,255,255,0.03)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                </radialGradient>
                <radialGradient id="labelGradWed" cx="42%" cy="30%" r="75%">
                  <stop offset="0%" stopColor="#e6f6fb" />
                  <stop offset="35%" stopColor="#a3dceb" />
                  <stop offset="65%" stopColor="#45a8c7" />
                  <stop offset="100%" stopColor="#1f4f63" />
                </radialGradient>
              </defs>

              <circle cx="150" cy="150" r="148" fill="#12242c" />

              {[134, 122, 110, 99, 89, 79, 70, 62, 55].map((r, i) => (
                <circle key={r} cx="150" cy="150" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={i % 3 === 0 ? 1.2 : 0.8} />
              ))}

              <circle cx="150" cy="150" r="148" fill="url(#vinylSheenWed)" />
              <circle cx="150" cy="150" r="42" fill="url(#labelGradWed)" />
              <circle cx="150" cy="150" r="42" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />

              <text x="150" y="146" textAnchor="middle" dominantBaseline="middle" fontSize="8.5" fontFamily="'Cormorant Garamond', serif" fontWeight="600" letterSpacing="2.5" fill="#183f4f">
                P1 &amp; P2
              </text>
              <text x="150" y="158" textAnchor="middle" dominantBaseline="middle" fontSize="5.5" fontFamily="Inter, sans-serif" fontWeight="400" letterSpacing="1.5" fill="rgba(24,63,79,0.55)">
                THE COAST
              </text>

              <circle cx="150" cy="150" r="4.5" fill="#0e1a1f" />

              <AnimatePresence>
                {!armDown && (
                  <motion.g key="play-btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.18 }} style={{ transformOrigin: '150px 150px' }}>
                    <polygon points="145,142 145,158 160,150" fill="rgba(255,255,255,0.92)" />
                  </motion.g>
                )}
              </AnimatePresence>
            </svg>
          </div>
        </div>

        {/* Tonearm */}
        <svg viewBox="0 0 300 300" width="100%" height="100%" className="absolute inset-0 pointer-events-none z-20 overflow-visible" style={{ overflow: 'visible' }} aria-hidden="true">
          <motion.g
            initial={false}
            animate={{ rotate: armDown ? 0 : -62 }}
            transition={{ type: 'spring', stiffness: 45, damping: 12 }}
            style={{ originX: '88.666%', originY: '11.333%' }}
          >
            <rect x="0" y="0" width="300" height="300" fill="transparent" pointerEvents="none" />
            <line x1="266" y1="34" x2="200" y2="108" stroke="#3a4a52" strokeWidth="5" strokeLinecap="round" />
            <line x1="266" y1="34" x2="200" y2="108" stroke="#5b6d76" strokeWidth="3" strokeLinecap="round" />
            <line x1="200" y1="108" x2="192" y2="122" stroke="#2f3d44" strokeWidth="4" strokeLinecap="round" />
            <circle cx="192" cy="124" r="4" fill="#12242c" />
            <motion.circle
              cx="192" cy="124" r="2.5" fill="#6fc3dc"
              animate={{ opacity: playing ? [0.55, 1, 0.55] : 0.72 }}
              transition={playing ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
            />
          </motion.g>
          <circle cx="266" cy="34" r="12" fill="#2c3a41" stroke="#46565f" strokeWidth="1" />
          <circle cx="266" cy="34" r="5" fill="#5b6d76" />
          <circle cx="266" cy="34" r="2" fill="#1f2a2f" />
        </svg>
      </div>

      <div className="mt-4 lg:mt-8 w-full text-center px-2 sm:px-3">
        {/* invisible rather than removed while playing, so the button below doesn't jump */}
        <div className={`short:hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-sea-600 transition-opacity ${playing ? 'opacity-0' : ''}`}>
          Tap to Play
        </div>
      </div>

      <div className="mt-3 flex justify-center">
        <a
          href={playlistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-full text-[10px] font-semibold uppercase tracking-[0.18em] text-sea-700 border border-sea-200 bg-white/70 backdrop-blur-md transition-opacity hover:opacity-70"
        >
          Open on SoundCloud
        </a>
      </div>
    </div>
  )
}
