import { couple } from '../data/content'
import Waves from './Waves'

export default function Footer() {
  return (
    <footer className="relative">
      <Waves flip />
      <div className="bg-sea-100 pt-8 pb-20 lg:pb-12">
        <div className="w-full max-w-4xl mx-auto px-6 text-center">
          <p className="script-bold font-script text-4xl lg:text-3xl text-sea-900 mb-3">
            {couple.partnerOne} &amp; {couple.partnerTwo}
          </p>
          <p className="text-sm text-sea-700">
            <span className="block sm:inline">{couple.date}</span>
            <span className="hidden sm:inline"> &middot; </span>
            <span className="block sm:inline">{couple.venue}, {couple.location}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
