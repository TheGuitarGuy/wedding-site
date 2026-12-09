import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gallery } from '../data/content'

function CameraIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  )
}

function Tile({ item, index, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(index)}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: (index % 6) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group relative aspect-square overflow-hidden rounded-xl border border-sea-100 bg-sea-50"
    >
      {item.src ? (
        <img src={item.src} alt={item.alt} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-sea-300 bg-gradient-to-br from-sea-50 via-sand-100 to-sea-100">
          <CameraIcon />
          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.15em]">Add Photo</span>
        </div>
      )}
    </motion.button>
  )
}

export default function Gallery() {
  const [openIndex, setOpenIndex] = useState(null)
  const hasSelection = openIndex !== null
  const active = hasSelection ? gallery[openIndex] : null

  const close = () => setOpenIndex(null)
  const step = (dir) => setOpenIndex(i => (i + dir + gallery.length) % gallery.length)

  return (
    <section id="gallery" className="relative snap-start min-h-[calc(100*var(--svh)-4rem)] flex flex-col justify-center py-[clamp(1rem,4*var(--svh),3rem)] md:py-28 bg-sea-50/60">
      <div className="w-full max-w-6xl mx-auto px-6 md:px-8">
        <div className="text-center mb-[clamp(1rem,3*var(--svh),2rem)] md:mb-12">
          <p className="short:hidden text-[11px] font-bold tracking-[0.3em] uppercase mb-3 text-sea-500">Moments</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-sea-900">Our Gallery</h2>
        </div>

        {/* phones: 3x3 so all nine fit one screen, narrowed on short screens so the rows fit the height */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-[calc(100*var(--svh)-12rem)] sm:max-w-none mx-auto">
          {gallery.map((item, i) => (
            <Tile key={i} item={item} index={i} onOpen={setOpenIndex} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {hasSelection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-sea-900/80 backdrop-blur-sm px-6"
            onClick={close}
          >
            <button
              aria-label="Close"
              onClick={close}
              className="absolute z-10 top-4 right-4 w-10 h-10 flex items-center justify-center text-white/80 hover:text-white text-3xl leading-none"
            >
              &times;
            </button>

            <button
              aria-label="Previous photo"
              onClick={(e) => { e.stopPropagation(); step(-1) }}
              className="absolute z-10 left-2 sm:left-8 w-10 h-10 rounded-full flex items-center justify-center bg-sea-900/50 text-white/80 hover:text-white text-2xl leading-none"
            >
              &#8249;
            </button>
            <button
              aria-label="Next photo"
              onClick={(e) => { e.stopPropagation(); step(1) }}
              className="absolute z-10 right-2 sm:right-8 w-10 h-10 rounded-full flex items-center justify-center bg-sea-900/50 text-white/80 hover:text-white text-2xl leading-none"
            >
              &#8250;
            </button>

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full aspect-square rounded-xl overflow-hidden bg-sea-800 flex items-center justify-center"
            >
              {active.src ? (
                <img src={active.src} alt={active.alt} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-3 text-sea-200">
                  <CameraIcon />
                  <span className="text-xs font-semibold uppercase tracking-[0.15em]">Add Photo</span>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
