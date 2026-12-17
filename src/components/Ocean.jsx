// One irregular swell per 1440 units; start/end heights and slopes match so it tiles seamlessly
const SWELL = [
  [150, 30, 330, 25, 480, 50],
  [630, 75, 760, 92, 940, 70],
  [1100, 50, 1290, 90, 1440, 60],
]
const tiledCrest = (() => {
  const curve = (dx) => SWELL.map((c) => `C${c.map((v, i) => (i % 2 ? v : v + dx)).join(',')}`).join(' ')
  return `M0,60 ${curve(0)} ${curve(1440)} L2880,120 L0,120 Z`
})()

// Back to front. Each band of swell drifts sideways at its own pace;
// nearer water is darker and moves faster. In dark mode the bands become still sand dunes.
const SWELLS = [
  { fill: 'rgb(var(--swell-1))', top: '0%', drift: '38s', reverse: false },
  { fill: 'rgb(var(--swell-2))', top: 'var(--swell-2-top)', drift: '26s', reverse: true },
  { fill: 'rgb(var(--swell-3))', top: 'var(--swell-3-top)', drift: '18s', reverse: false },
]

function Swell({ fill, top, drift, reverse }) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top }}>
      <div className="h-10 lg:h-9 overflow-hidden shrink-0">
        <svg
          viewBox="0 0 2880 120"
          preserveAspectRatio="none"
          className="ocean-drift block h-full w-[200%]"
          style={{ animationDuration: drift, animationDirection: reverse ? 'reverse' : 'normal' }}
        >
          <path d={tiledCrest} style={{ fill }} />
        </svg>
      </div>
      <div className="flex-1 -mt-px" style={{ background: fill }} />
    </div>
  )
}

// Line-art sailboat to match the sanderlings
function Sailboat() {
  return (
    <svg viewBox="0 0 60 56" className="w-full h-auto text-sea-700" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M30,5 L37,7.5 L30,10" style={{ fill: 'rgb(var(--blush))', stroke: 'rgb(var(--blush))' }} />
      <path d="M30,5 V44" />
      <path d="M32,10 C40,20 46,32 49,42 L32,42 Z" style={{ fill: 'rgb(var(--sail))' }} />
      <path d="M28,14 C23,22 18,32 14,42 L28,42 Z" style={{ fill: 'rgb(var(--sail))' }} />
      <path d="M7,45 L53,45 L46,53 L14,53 Z" style={{ fill: 'rgb(var(--hull))' }} />
    </svg>
  )
}

// Boats sail between swell bands, so the nearer swell laps over their hulls.
// Negative delays start them part-way across so they're on screen right away.
const BOATS = [
  { band: 0, width: 'var(--boat-far)', duration: '95s', delay: '-40s', reverse: true, restX: '68vw' },
  { band: 1, width: 'var(--boat-near)', duration: '70s', delay: '-18s', reverse: false, restX: '22vw' },
]

function Boat({ top, width, duration, delay, reverse, restX }) {
  return (
    <div
      className="ocean-sail absolute left-0"
      style={{
        top,
        width,
        animationDuration: duration,
        animationDelay: delay,
        animationDirection: reverse ? 'reverse' : 'normal',
        '--rest-x': restX,
      }}
    >
      <div className="ocean-rock" style={reverse ? { scale: '-1 1' } : undefined}>
        <Sailboat />
      </div>
    </div>
  )
}

export default function Ocean() {
  return (
    <div className="absolute inset-0 pointer-events-none z-[1]" aria-hidden="true">
      <div className="ocean absolute inset-x-0 bottom-0">
        {SWELLS.map((swell, i) => (
          <div key={swell.fill}>
            <Swell {...swell} />
            {BOATS.filter((b) => b.band === i).map((boat) => (
              <Boat
                key={boat.width}
                // sit on the next band's crest line, hull just below it
                top={`calc(${SWELLS[i + 1].top} - ${boat.width} * 0.62)`}
                {...boat}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
