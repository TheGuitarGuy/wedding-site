// Chrome on iPhone resizes the whole page when its toolbar hides or comes back, which changes svh, so anything
// sized from the screen would grow and shrink mid-scroll. On touch screens we settle on one height while the
// page loads and keep it, until the phone is turned.
//   --svh            1% of that height (index.css falls back to the real 1svh, which is what desktop uses)
//   .screen-max-*    set on <html> when that height is at most this many px, in place of max-height media queries
//   .screen-short    the same for phones with very little height (the `short:` variant in tailwind.config.js)
const SETTLE_MS = 1000 // how long the height may keep changing after the phone is turned

function measure() {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;top:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'
  document.documentElement.appendChild(probe)
  const { height } = probe.getBoundingClientRect()
  probe.remove()
  return height
}

export default function initScreenHeight() {
  const root = document.documentElement
  const touch = window.matchMedia('(pointer: coarse)').matches
  let width = window.innerWidth
  let touched = false
  let settleUntil = 0

  const apply = () => {
    const height = measure()
    if (touch) root.style.setProperty('--svh', `${height / 100}px`)
    root.classList.toggle('screen-max-640', height <= 640)
    root.classList.toggle('screen-max-600', height <= 600)
    root.classList.toggle('screen-short', height <= 520 && width < 768)
  }

  apply()
  window.addEventListener('touchstart', () => { touched = true }, { once: true, passive: true })
  window.addEventListener('resize', () => {
    if (window.innerWidth !== width) {
      width = window.innerWidth
      settleUntil = Date.now() + SETTLE_MS
    }
    if (!touch || !touched || Date.now() < settleUntil) apply()
  })
}
