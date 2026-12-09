import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { faqs } from '../data/content'

// Phones show the questions across two screens (one answer open per screen) so each fits without scrolling;
// md and up shows them all in one list.
const PAGES = [faqs.slice(0, 4), faqs.slice(4)]

function FAQItem({ item, isOpen, onToggle }) {
  return (
    <div className="border-b border-sea-100">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 py-3 short:py-2 md:py-5 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-serif text-lg short:text-base sm:text-xl text-sea-900 leading-snug">{item.q}</span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 text-2xl leading-none text-sea-500"
        >
          +
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-3 short:pb-2 md:pb-5 text-[0.95rem] short:text-sm md:text-base text-sea-700/80 font-light leading-relaxed max-w-2xl">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Header({ eyebrow, title }) {
  return (
    <div className="text-center mb-[clamp(0.75rem,3*var(--svh),2rem)] md:mb-12">
      <p className="short:hidden text-[11px] font-bold tracking-[0.3em] uppercase mb-2 md:mb-3 text-sea-500">{eyebrow}</p>
      <h2 className="font-serif text-[length:min(1.65rem,calc((100vw-3rem)/11.5))] sm:text-4xl whitespace-nowrap sm:whitespace-normal text-sea-900">{title}</h2>
    </div>
  )
}

const SECTION = 'relative snap-start min-h-[calc(100*var(--svh)-4rem)] flex flex-col justify-center py-[clamp(1rem,4*var(--svh),3rem)] md:py-28 bg-sea-50/60'

export default function FAQ() {
  // the open answer on each page (-1 for none); the first page starts with its first answer open
  const [open, setOpen] = useState([0, -1])
  const toggle = (page, i) => setOpen((o) => o.map((v, p) => (p === page ? (v === i ? -1 : i) : v)))

  const list = (page) =>
    PAGES[page].map((item, i) => (
      <FAQItem key={item.q} item={item} isOpen={open[page] === i} onToggle={() => toggle(page, i)} />
    ))

  return (
    <>
      <section id="faqs" className={SECTION}>
        <div className="w-full max-w-3xl mx-auto px-6 md:px-8">
          <Header eyebrow="Good to Know" title="Frequently Asked Questions" />
          <div>
            {list(0)}
            <div className="hidden md:block">{list(1)}</div>
          </div>
        </div>
      </section>

      <section className={`${SECTION} md:hidden`} aria-label="More frequently asked questions">
        <div className="w-full max-w-3xl mx-auto px-6">
          <Header eyebrow="Good to Know" title="A Few More" />
          <div>{list(1)}</div>
        </div>
      </section>
    </>
  )
}
