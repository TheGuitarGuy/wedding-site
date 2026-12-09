import { motion } from 'framer-motion'
import { couple, chat, playlistUrl } from '../data/content'
import { openChat, ChatIcon } from './Chat'

const REVEAL = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
}
const LABEL = 'text-[11px] font-bold uppercase tracking-[0.3em] text-sea-700'
const BUTTON = 'flex items-center justify-center gap-2 min-h-[3rem] rounded-full px-6 text-xs font-semibold uppercase tracking-[0.16em]'

// Phones/tablets only: the when and where that desktop shows beside the record. It picks up in the hero's
// nearest wave (sand at night), so swiping down feels like sinking under the water.
export default function Details() {
  const [weekday, ...rest] = couple.date.split(', ')

  return (
    <section
      id="details"
      className="details-depths lg:hidden relative snap-start min-h-[calc(100*var(--svh)-4rem)] flex flex-col items-center justify-center gap-[clamp(1.5rem,6*var(--svh),3.5rem)] px-6 py-8 text-center"
    >
      <motion.div {...REVEAL}>
        <h2 className={LABEL}>When</h2>
        <p className="mt-2 font-serif text-[2.5rem] leading-tight text-sea-900">
          {weekday}
          <br />
          {rest.join(', ')}
        </p>
        <p className="mt-1 font-serif text-2xl text-sea-800">{couple.time}</p>
      </motion.div>

      <motion.div {...REVEAL}>
        <h2 className={LABEL}>Where</h2>
        <p className="mt-2 font-serif text-[2.5rem] leading-tight text-sea-900">{couple.venue}</p>
        <p className="mt-1 font-serif text-2xl text-sea-800">{couple.location}</p>
      </motion.div>

      <motion.div {...REVEAL} className="w-full max-w-xs flex flex-col gap-3">
        {chat.enabled && (
          <button type="button" onClick={openChat} className={`${BUTTON} bg-sea-700 text-sand-50`}>
            <ChatIcon size={16} />
            Ask us a question
          </button>
        )}
        <a href={playlistUrl} target="_blank" rel="noopener noreferrer" className={`${BUTTON} border border-sea-700/40 text-sea-800`}>
          Our songs on SoundCloud
        </a>
      </motion.div>
    </section>
  )
}
