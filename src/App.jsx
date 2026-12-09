import { useCallback, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Details from './components/Details'
import Gallery from './components/Gallery'
import Registry from './components/Registry'
import FAQ from './components/FAQ'
import Footer from './components/Footer'
import Rsvp from './components/Rsvp'
import Chat from './components/Chat'
import { chat } from './data/content'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [rsvpOpen, setRsvpOpen] = useState(false)
  const finishLoading = useCallback(() => {
    // always land on the home page, not wherever snapping or scroll restoration put us
    window.scrollTo({ top: 0, behavior: 'instant' })
    setLoaded(true)
  }, [])

  return (
    <div className="min-h-screen">
      <AnimatePresence>{!loaded && <Loader key="loader" onDone={finishLoading} />}</AnimatePresence>
      <Nav onRsvp={() => setRsvpOpen(true)} />
      <main>
        {/* Hero mounts as the loader fades so its wave intro plays in view */}
        {loaded ? <Hero /> : <div className="min-h-[calc(100*var(--svh))] snap-start" />}
        <Details />
        <Gallery />
        <Registry />
        <FAQ />
      </main>
      <Footer />
      <Rsvp open={rsvpOpen} onClose={() => setRsvpOpen(false)} />
      {chat.enabled && <Chat />}
    </div>
  )
}
