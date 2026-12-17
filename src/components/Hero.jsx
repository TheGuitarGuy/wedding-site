import { motion } from 'framer-motion'
import { couple, chat } from '../data/content'
import { openChat, ChatIcon } from './Chat'
import PlaylistRecord from './PlaylistRecord'
import Ocean from './Ocean'
import NightBeach from './NightBeach'
import WrittenNames from './WrittenNames'
import { WRITTEN_TEXT } from './writtenNamesData'

export default function Hero() {
  // Content appears while the intro wave covers the hero, so the wave "leaves" it behind
  const CONTAINER = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } }
  const ITEM = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } }

  return (
    // Below lg the hero is exactly one screen: names, when and where, then a record sized to the room that's
    // left, and the ocean/campfire (--hero-art in index.css).
    // A phone on its side is too short for all that, so there it gets a minimum height and scrolls.
    <section
      id="home"
      className="relative h-[calc(100*var(--svh))] max-lg:landscape:min-h-[36rem] lg:h-auto lg:min-h-[calc(100*var(--svh))] flex flex-col lg:justify-center overflow-hidden hero-atmosphere
        pt-[calc(4rem+clamp(0.5rem,2.5*var(--svh),2rem))] pb-[calc(var(--hero-art)+0.5rem)] lg:pt-40 lg:pb-24"
    >
      {/* soft drifting circles for beach-glass texture */}
      <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-sea-100/60 blur-3xl" />
        <div className="absolute bottom-10 -left-16 w-64 h-64 rounded-full bg-gold-300/20 blur-3xl" />
      </div>

      <div className="relative z-[2] max-w-6xl mx-auto px-6 md:px-8 w-full flex-1 min-h-0 flex flex-col lg:flex-none lg:grid lg:grid-cols-2 lg:gap-20 lg:items-center">
        <motion.div variants={CONTAINER} initial="hidden" animate="show" className="shrink-0 text-center lg:text-left">
          <motion.p variants={ITEM} className="text-[10px] lg:text-[11px] font-bold tracking-[0.3em] uppercase mb-[clamp(0.25rem,1*var(--svh),0.75rem)] lg:mb-4 text-sea-700 lg:text-sea-500">
            The marriage of
          </motion.p>
          {/* One line at every width (on desktop it's sized to its column). The names are written out by hand
              (WrittenNames); its pen paths are traced for these exact names, so other names fall back to text. */}
          <h1 className="font-script text-[length:min(3.8rem,calc((100vw-3rem)/7))] sm:text-[4.5rem] lg:text-[length:min(4.5rem,calc((min(100vw,72rem)-9rem)/14))] whitespace-nowrap leading-[1.1] mb-[clamp(0rem,0.75*var(--svh),0.5rem)] lg:mb-6">
            {`${couple.partnerOne} & ${couple.partnerTwo}` === WRITTEN_TEXT ? (
              <>
                <span className="sr-only">{WRITTEN_TEXT}</span>
                <WrittenNames className="block mx-auto lg:mx-0 my-[0.1em]" />
              </>
            ) : (
              // padding + matching negative margin: the gradient (background-clip: text) only paints inside
              // the box, so this gives the script swashes room without moving the names
              <span className="gradient-sea-text inline-block px-[0.15em] -mx-[0.15em]">
                {couple.partnerOne} &amp; {couple.partnerTwo}
              </span>
            )}
          </h1>
          <div className="relative">
            {/* night only, phones/tablets: the moon sits in the free space beside the date */}
            <div className="night-moon hidden dark:block lg:!hidden absolute right-2 top-1 w-7 h-7 sm:w-10 sm:h-10 rounded-full" aria-hidden="true" />
            <motion.p variants={ITEM} className="text-lg sm:text-xl font-serif text-sea-800">
              {couple.date}
            </motion.p>
            <motion.p variants={ITEM} className="text-lg leading-tight lg:leading-7 font-serif text-sea-800 lg:text-sea-700 mb-1.5 lg:mb-2">
              {couple.time}
            </motion.p>
            <motion.p variants={ITEM} className="text-[length:min(0.75rem,calc((100vw-3rem)/26))] sm:text-sm font-medium lg:font-normal whitespace-nowrap uppercase tracking-[0.12em] lg:tracking-[0.15em] text-sea-700 lg:text-sea-500">
              {couple.venue} · {couple.location}
            </motion.p>
          </div>
          {chat.enabled && (
            <motion.div variants={ITEM} className="mt-[clamp(0.5rem,1.75*var(--svh),1.25rem)] lg:mt-6">
              <button
                type="button"
                onClick={openChat}
                className="inline-flex items-center gap-2 rounded-full border border-sea-300 px-4 py-2 text-[10px] lg:text-[11px] font-semibold uppercase tracking-[0.14em] lg:tracking-[0.18em] text-sea-700 transition-colors hover:border-sea-500 hover:bg-sea-50 dark:hover:bg-sea-100"
              >
                <ChatIcon size={14} />
                Have a question? Ask {chat.name}
              </button>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="record-stage flex-1 min-h-0 w-full mt-[clamp(0.5rem,2*var(--svh),1.25rem)] lg:mt-0 flex items-center justify-center"
        >
          <PlaylistRecord />
        </motion.div>
      </div>

      <Ocean />
      {/* after the ocean so the campfire sits on top of the night sand */}
      <NightBeach />

      <a
        href="#gallery"
        aria-label="Scroll to the gallery"
        className="lg:hidden absolute z-[3] bottom-2 left-1/2 -translate-x-1/2 px-6 py-4 text-sea-800"
      >
        <svg className="scroll-hint" width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4,3 L10,9 L16,3" />
        </svg>
      </a>
    </section>
  )
}
