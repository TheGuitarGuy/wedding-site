import { motion } from 'framer-motion'
import { registry } from '../data/content'

function GiftIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </svg>
  )
}

export default function Registry() {
  const live = Boolean(registry.url)
  // with no registry link yet, render plain cards instead of links that go nowhere
  const linkProps = live ? { href: registry.url, target: '_blank', rel: 'noopener noreferrer' } : {}
  const Card = live ? motion.a : motion.div

  return (
    <section id="registry" className="relative snap-start min-h-[calc(100*var(--svh)-4rem)] flex flex-col justify-center py-[clamp(1rem,4*var(--svh),3rem)] md:py-28">
      <div className="w-full max-w-5xl mx-auto px-6 md:px-8">
        <div className="text-center mb-[clamp(1rem,3*var(--svh),2rem)] md:mb-12">
          <p className="short:hidden text-[11px] font-bold tracking-[0.3em] uppercase mb-3 text-sea-500">With Gratitude</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-sea-900 mb-2 sm:mb-4 short:mb-0">Registry</h2>
          <p className="short:hidden max-md:[.screen-max-600_&]:hidden text-sm sm:text-base leading-snug sm:leading-normal text-sea-700/75 max-w-lg mx-auto font-light">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam.
          </p>
        </div>

        {/* phones: compact rows so all three fit one screen; cards from sm up */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-5">
          {registry.highlights.map((r, i) => (
            <Card
              key={r.name}
              {...linkProps}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`group flex flex-row sm:flex-col items-center gap-3 sm:gap-0 text-left sm:text-center px-3.5 py-3 short:py-2.5 sm:p-8 rounded-2xl border border-sea-100 bg-sand-50 transition-all duration-300 ${live ? 'hover:border-sea-300 hover:shadow-[0_20px_48px_rgba(31,79,99,0.08)]' : ''}`}
            >
              <div className={`shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center sm:mb-4 bg-sea-50 text-sea-600 transition-colors ${live ? 'group-hover:bg-sea-100' : ''}`}>
                <GiftIcon />
              </div>
              <div className="flex-1 min-w-0 sm:contents">
                <h3 className="font-serif text-lg sm:text-xl leading-tight sm:leading-normal text-sea-900 sm:mb-2">{r.name}</h3>
                <p className="text-sm leading-snug sm:leading-normal text-sea-700/70 font-light sm:mb-5">{r.blurb}</p>
              </div>
              {live ? (
                <>
                  <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-[0.18em] text-sea-600 group-hover:text-sea-800">
                    View on {registry.provider} &rarr;
                  </span>
                  <span className="sm:hidden shrink-0 text-lg text-sea-500" aria-hidden="true">&rarr;</span>
                </>
              ) : (
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-sea-500/80">Coming soon</span>
              )}
            </Card>
          ))}
        </div>

        {live && (
          <div className="mt-[clamp(1rem,3*var(--svh),2rem)] md:mt-10 text-center">
            <a
              href={registry.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-7 py-3 rounded-full bg-sea-600 text-sand-50 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-sea-700"
            >
              Shop our {registry.provider} registry
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
