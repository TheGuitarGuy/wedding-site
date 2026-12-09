import { couple } from '../data/content'
import Waves from './Waves'

export default function Footer() {
  return (
    // phones: a closing screen of its own, so the last swipe never lands half on the FAQ
    <footer className="relative snap-start md:snap-end min-h-[calc(100*var(--svh)-4rem)] md:min-h-0 flex flex-col md:block">
      <Waves flip />
      <div className="flex-1 flex flex-col justify-center md:block bg-sea-100 pt-8 pb-12">
        <div className="w-full max-w-4xl mx-auto px-6 text-center">
          <p className="font-script text-3xl text-sea-800 mb-3">
            {couple.partnerOne} &amp; {couple.partnerTwo}
          </p>
          <p className="text-sm text-sea-700/80">
            <span className="block sm:inline">{couple.date}</span>
            <span className="hidden sm:inline"> &middot; </span>
            <span className="block sm:inline">{couple.venue}, {couple.location}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
