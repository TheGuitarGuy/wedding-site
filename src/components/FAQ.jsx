import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { faqs } from '../data/content'

function FAQItem({ item, isOpen, onToggle }) {
  return (
    <div className="border-b border-sea-100">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-6 py-4 md:py-5 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-serif text-lg sm:text-xl text-sea-900 leading-snug">{item.q}</span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 w-6 text-center text-2xl leading-none text-sea-500"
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
            <p className="pb-4 md:pb-5 text-[0.95rem] md:text-base text-sea-700/80 font-light leading-relaxed max-w-2xl">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FAQ() {
  // index of the open answer, or -1 for none
  const [open, setOpen] = useState(0)

  return (
    <section id="faqs" className="relative md:min-h-[calc(100*var(--svh)-4rem)] flex flex-col justify-center py-16 md:py-28 bg-sea-50/60">
      <div className="w-full max-w-3xl mx-auto px-6 md:px-8">
        <div className="text-center mb-8 md:mb-12">
          <p className="text-[11px] font-bold tracking-[0.3em] uppercase mb-3 text-sea-500">Good to Know</p>
          <h2 className="font-serif text-[length:min(1.65rem,calc((100vw-3rem)/11.5))] sm:text-4xl whitespace-nowrap sm:whitespace-normal text-sea-900">
            Frequently Asked Questions
          </h2>
        </div>
        <div>
          {faqs.map((item, i) => (
            <FAQItem key={item.q} item={item} isOpen={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </div>
      </div>
    </section>
  )
}
