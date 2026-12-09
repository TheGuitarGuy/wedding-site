import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { couple } from '../data/content'
import useTheme from '../useTheme'

const navLinks = [
  { label: 'Gallery', href: '#gallery' },
  { label: 'Registry', href: '#registry' },
  { label: 'FAQs', href: '#faqs' },
]

function ThemeToggle() {
  const { dark, toggle } = useTheme()
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Daytime' : 'Bonfire night'}
      className="relative w-9 h-9 rounded-full flex items-center justify-center text-sea-700 hover:bg-sea-100 transition-colors"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={dark ? 'sun' : 'moon'}
          viewBox="0 0 24 24"
          className="w-[18px] h-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ opacity: 0, rotate: -40, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 40, scale: 0.7 }}
          transition={{ duration: 0.2 }}
        >
          {dark ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          ) : (
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  )
}

export default function Nav({ onRsvp }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const initials = `${couple.partnerOne.charAt(0)} & ${couple.partnerTwo.charAt(0)}`

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-sea-100 bg-sand-50/[0.88]"
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="font-script text-2xl text-sea-700">
            {initials}
          </a>

          <div className="flex items-center gap-3 md:gap-8">
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map(({ label, href }) => (
                <a key={label} href={href} className="text-sm font-medium tracking-wide text-sea-700/80 hover:text-sea-700 transition-colors">
                  {label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => { setMenuOpen(false); onRsvp() }}
              className="px-4 py-2 rounded-full bg-sea-600 text-sand-50 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-sea-700"
            >
              RSVP
            </button>

            <ThemeToggle />

            <button
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden flex flex-col gap-1.5 p-1"
            >
              <motion.span animate={menuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }} transition={{ duration: 0.2 }} className="block w-5 h-px bg-sea-700" />
              <motion.span animate={{ opacity: menuOpen ? 0 : 1 }} transition={{ duration: 0.15 }} className="block w-5 h-px bg-sea-700" />
              <motion.span animate={menuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }} transition={{ duration: 0.2 }} className="block w-5 h-px bg-sea-700" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed top-16 left-0 right-0 z-40 md:hidden border-b border-sea-100 bg-sand-50"
          >
            <div className="px-6 py-7 flex flex-col gap-5">
              {navLinks.map(({ label, href }) => (
                <a key={label} href={href} onClick={() => setMenuOpen(false)} className="text-base font-medium tracking-wide text-sea-800">
                  {label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
