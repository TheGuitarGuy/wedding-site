import { useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// Palette: muted, earthy, nothing pure white or fully saturated
const INK = 'url(#firelight)' // parchment ink that warms toward the fire (see gradient below)
const WASH = {
  rose: '#b9837a',
  ochre: '#b08a4e',
  sage: '#7d8a6a',
  indigo: '#5a6384',
  bark: '#7a5a40',
}
const rand = (min, max) => min + Math.random() * (max - min)

function Stars() {
  const [stars] = useState(() =>
    Array.from({ length: 80 }, (_, i) => ({
      id: i,
      left: rand(1, 99),
      top: rand(9, 70),
      size: Math.random() < 0.12 ? rand(2.2, 3) : rand(0.8, 1.8),
      delay: rand(0, 7),
      duration: rand(2.5, 6),
    })),
  )
  return stars.map(({ id, left, top, size, delay, duration }) => (
    <span
      key={id}
      className={`night-star absolute rounded-full bg-[#f4efe0] ${size > 2 ? 'night-star--bright' : ''}`}
      style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
    />
  ))
}

// Each streaks across once per cycle; long, uneven cycles keep them feeling rare and unscripted
const SHOOTING_STARS = [
  { top: '14%', left: '72%', duration: '11s', delay: '2s' },
  { top: '8%', left: '38%', duration: '17s', delay: '7s' },
  { top: '24%', left: '90%', duration: '23s', delay: '13s' },
]

function ShootingStars() {
  return SHOOTING_STARS.map(({ top, left, duration, delay }) => (
    <span key={left} className="shooting-star absolute" style={{ top, left, animationDuration: duration, animationDelay: delay }} />
  ))
}

// Watercolor wash behind a shape, nudged off-register like a risograph print
function Wash({ d, color, opacity = 0.42 }) {
  return <path d={d} fill={color} fillOpacity={opacity} stroke="none" filter="url(#wash)" transform="translate(1.6,1.2)" />
}

// A group that moves about a pivot given in scene units (see .camp-move in index.css).
// Class names are spelled out in full so Tailwind keeps their styles in the build.
const MOVES = {
  sway: 'camp-sway',
  nestle: 'camp-nestle',
  roast: 'camp-roast',
  breathe: 'camp-breathe',
  thump: 'camp-thump',
}

function Move({ kind, pivot, delay, children }) {
  return (
    <g className={`camp-move ${MOVES[kind]}`} style={{ transformOrigin: pivot, animationDelay: delay }}>
      {children}
    </g>
  )
}

// One sip, every 9s: hold → lift (elbow bends, mug tips to her lips, head tilts back) → drink → lower.
// SMIL rather than CSS so the arm path itself can bend; all three parts share these keyTimes.
const SIP = {
  dur: '9s',
  keyTimes: '0;0.6;0.7;0.82;0.92;1',
  keySplines: '0 0 1 1;0.4 0 0.3 1;0 0 1 1;0.4 0 0.3 1;0 0 1 1',
}
const sipValues = (rest, sip) => [rest, rest, sip, sip, rest, rest].join(';')

function SipAnimation({ attributeName, type, values, additive }) {
  const Tag = type ? 'animateTransform' : 'animate'
  return (
    <Tag
      attributeName={attributeName}
      type={type}
      values={values}
      additive={additive}
      dur={SIP.dur}
      keyTimes={SIP.keyTimes}
      keySplines={SIP.keySplines}
      calcMode="spline"
      repeatCount="indefinite"
    />
  )
}

// Mug held close, with a thread of steam
function Mug({ x, y, late, fill = 'none', sips, children }) {
  return (
    <g strokeWidth="1.3">
      {children}
      <path d={`M${x},${y} h6 v6 c0,2 -6,2 -6,0 z M${x + 6},${y + 1.5} c2.6,0 2.6,3 0,3`} fill={fill} />
      {/* steam; hidden while the mug is at her lips */}
      <g>
        {sips && <SipAnimation attributeName="opacity" values={sipValues('1', '0')} />}
        <path className={`camp-steam ${late ? 'camp-steam--late' : ''}`} d={`M${x + 3},${y - 3} c-2,-3 2,-5 0,-8`} strokeWidth="1" />
      </g>
    </g>
  )
}

// Friends gathered close around a fire on the dunes, drawn like pen and ink on grainy paper.
// Ground line is y=120; the fire sits at x=190.
function Campfire() {
  const still = useReducedMotion()
  return (
    <svg viewBox="0 0 380 124" className="w-full h-auto overflow-visible" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <defs>
        {/* ink warms from ember orange near the fire to soft parchment at the edges */}
        <radialGradient id="firelight" gradientUnits="userSpaceOnUse" cx="190" cy="100" r="200">
          <stop offset="0%" stopColor="#f2b27a" />
          <stop offset="35%" stopColor="#ebcfa3" />
          <stop offset="100%" stopColor="#d9ccb2" />
        </radialGradient>

        <radialGradient id="campGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f4a860" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#d9793e" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#d9793e" stopOpacity="0" />
        </radialGradient>

        {/* pen on heavy-grain paper: a gentle wobble, then grain eating into the stroke */}
        <filter id="ink" x="-5%" y="-15%" width="110%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="9" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.55 0 0 0 1.3" result="grainMask" />
          <feComposite in="wobbly" in2="grainMask" operator="in" />
        </filter>

        {/* watercolor: soft uneven edges, pooled grain, a touch of bleed */}
        <filter id="wash" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="12" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="bled" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3" result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.7 0 0 0 1.05" result="gm" />
          <feComposite in="bled" in2="gm" operator="in" result="grainy" />
          <feGaussianBlur in="grainy" stdDeviation="0.5" />
        </filter>
      </defs>

      <ellipse className="fire-glow" cx="190" cy="108" rx="200" ry="68" fill="url(#campGlow)" stroke="none" />

      {/* ── washes first, so the ink sits on top ── */}
      <Wash color={WASH.sage} d="M20,93 C16,104 18,114 22,119 L46,117 C48,106 45,95 39,90 C33,87 25,88 20,93 Z" />
      <Move kind="sway" pivot="104px 112px">
        <Wash color={WASH.rose} d="M78,97 C75,105 77,111 81,113 L124,112 C126,103 124,94 118,89 C109,85 91,86 84,91 Z" />
      </Move>
      <Wash color={WASH.bark} opacity={0.3} d="M58,120 C56,114 60,110 66,110 L138,110 C144,110 146,115 144,120 Z" />
      <Wash color={WASH.indigo} opacity={0.36} d="M240,116 C246,110 262,110 269,116 L268,121 L240,121 Z" />
      <Move kind="sway" pivot="311px 121px" delay="-2.5s">
        <Wash color={WASH.ochre} d="M291,100 C289,110 291,118 295,121 L331,121 C334,110 332,98 327,91 C319,86 301,88 294,94 Z" />
      </Move>
      <Wash color="#e36b34" opacity={0.5} d="M190,116 C170,114 166,100 174,88 C176,96 180,97 181,91 C181,81 186,72 191,62 C194,75 200,81 199,92 C202,88 204,85 205,81 C212,95 210,114 190,116 Z" />

      <g filter="url(#ink)">
        {/* ── her, bundled up with cocoa: long hair falling down her back ── */}
        <g>
          {/* head tips back a little as she drinks */}
          <g>
            {!still && <SipAnimation attributeName="transform" type="rotate" values={sipValues('0 34 89', '-7 34 89')} />}
            <circle cx="34" cy="80" r="9" />
            <path d="M26.5,75 C22,81 22,91 25,99" strokeWidth="1.3" />
            <path d="M29,72.5 C33,70 39,71 42,75.5" strokeWidth="1.2" />
            <path d="M31,83.5 C33,85 36,85 38,83.5" strokeWidth="1.1" />
          </g>
          <path d="M27,90 C22,98 21,110 24,119" />
          <path d="M40,89 C43,93 44,97 44,100" />
          <path d="M25,117 L44,105 L49,120" />
          {/* arm: resting at her chest → elbow out, hand up at her chin */}
          <path d="M38,93 C41,98 43,100 46,100" strokeWidth="1.4">
            {!still && <SipAnimation attributeName="d" values={sipValues('M38,93 C41,98 43,100 46,100', 'M38,93 C45,97 45,91 39,88')} />}
          </path>
          {/* mug rises so its rim meets her lips, tipping toward her */}
          <Mug x={45} y={96} fill="rgb(var(--swell-2))" sips={!still}>
            {!still && (
              <>
                <SipAnimation attributeName="transform" type="translate" values={sipValues('0 0', '-9 -12.5')} />
                <SipAnimation attributeName="transform" type="rotate" values={sipValues('0 45 96', '-32 45 96')} additive="sum" />
              </>
            )}
          </Mug>
        </g>

        {/* ── the couple on driftwood: she rests her head on his shoulder ── */}
        <g>
          <path d="M58,120 C56,114 60,110 66,110 L138,110 C144,110 146,115 144,120" strokeWidth="1.5" />
          <path d="M68,115 C88,117 110,114 130,116" strokeWidth="1" strokeOpacity="0.6" />
          <Move kind="sway" pivot="104px 112px">
          {/* her: bun, head tipped onto his shoulder */}
          <Move kind="nestle" pivot="98px 88px">
            <circle cx="96" cy="79" r="9" />
            <circle cx="89.5" cy="71" r="3.6" strokeWidth="1.3" />
            <path d="M92,82.5 C94,84 97,84 99,82.5" strokeWidth="1.1" />
          </Move>
          <path d="M87,89 C82,97 81,104 83,110" />
          <path d="M99,109 L113,108 L115,120" strokeWidth="1.5" />
          {/* him: a tuft of hair, a collar */}
          <circle cx="113" cy="74" r="9" />
          <path d="M107,67.5 C108.5,63 113,63 114.5,66.5 C115.5,63.5 119,64 119.5,67.5" strokeWidth="1.2" />
          <path d="M110,77.5 C112,79 115,79 117,77.5" strokeWidth="1.1" />
          <path d="M108,86 C111,89 115,89 118.5,86" strokeWidth="1.2" />
          <path d="M120,86 C124,93 125,100 123,108" />
          <path d="M119,110 L135,106 L138,120" />
          </Move>
          <path className="camp-heart" d="M104,58 C101,55.5 100,52.5 102.5,51.8 C103.6,51.5 104,52.3 104,53 C104,52.3 104.4,51.5 105.5,51.8 C108,52.5 107,55.5 104,58 Z" stroke="#c98f86" fill="#c98f86" fillOpacity="0.6" strokeWidth="0.9" />
        </g>

        {/* ── the fire: stones, a teepee of driftwood, flames ── */}
        <g>
          <path d="M164,116 L190,76 L216,116 M174,116 L194,80 M208,116 L188,79" stroke="#9c7552" strokeWidth="2.6" />
          <path className="fire-flame" style={{ animationDuration: '1.2s' }} fill="#e0703a" fillOpacity="0.85" stroke="none"
            d="M190,116 C170,114 166,100 174,88 C176,96 180,97 181,91 C181,81 186,72 191,62 C194,75 200,81 199,92 C202,88 204,85 205,81 C212,95 210,114 190,116 Z" />
          <path className="fire-flame" style={{ animationDuration: '0.85s', animationDelay: '-0.3s' }} fill="#eba452" fillOpacity="0.9" stroke="none"
            d="M190,116 C178,114 175,104 181,95 C183,99 185,100 186,96 C186,88 189,82 192,75 C195,85 200,90 199,98 C202,101 202,110 190,116 Z" />
          <path className="fire-flame" style={{ animationDuration: '0.65s', animationDelay: '-0.2s' }} fill="#f4d69a" stroke="none"
            d="M190,116 C183,114 182,108 186,102 C187,105 189,105 189,102 C190,98 192,94 193,91 C196,98 198,105 195,110 C194,114 192,116 190,116 Z" />
          <path className="fire-flame" style={{ animationDuration: '1.2s' }} stroke="#f2b27a" strokeWidth="1.2"
            d="M190,116 C170,114 166,100 174,88 C176,96 180,97 181,91 C181,81 186,72 191,62 C194,75 200,81 199,92 C202,88 204,85 205,81 C212,95 210,114 190,116" />
          {[[163, 118], [172, 116.5], [182, 118.5], [197, 118], [207, 116.5], [216, 118.5]].map(([x, y]) => (
            <path key={x} d={`M${x - 5},${y + 1} C${x - 5},${y - 3} ${x + 5},${y - 3.5} ${x + 5},${y + 1}`} strokeWidth="1.3" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} className="fire-ember" cx={184 + i * 3} cy="66" r="1" fill="#f2b27a" stroke="none"
              style={{ '--dx': `${[-16, 9, -3, 17, -11][i]}px`, animationDelay: `${i * 0.7}s`, animationDuration: `${2.4 + (i % 3) * 0.5}s` }} />
          ))}
        </g>

        {/* ── her, cross-legged with a ponytail, toasting a marshmallow ── */}
        <g>
          <circle cx="254" cy="82" r="9" />
          <path d="M261.5,77 C268,76 270,82 266,88 C264.5,90 263,90 262.5,88" strokeWidth="1.3" />
          <path d="M250.5,85 C252.5,86.5 255.5,86.5 257.5,85" strokeWidth="1.1" />
          <path d="M249,91 C246,99 246,106 249,113" />
          <path d="M260,91 C262,97 262,104 259,113" />
          <path d="M240,116 C246,110 262,110 269,116 M242,120 C250,116 260,116 267,120" />
          <path d="M252,96 C246,99 240,100 234,100" strokeWidth="1.4" />
          <Move kind="roast" pivot="234px 100px">
            <path d="M234,100 L212,79" stroke="#9c7552" strokeWidth="1.2" />
            <rect className="camp-mallow" x="207" y="73" width="5.5" height="4.5" rx="1.6" transform="rotate(-42 210 75)" fill="#efe2c6" strokeWidth="1" />
          </Move>
        </g>

        {/* ── two friends under one blanket: her curls against his shoulder ── */}
        <Move kind="sway" pivot="311px 121px" delay="-2.5s">
          <Move kind="nestle" pivot="304px 92px" delay="-3s">
            <circle cx="302" cy="83" r="9" />
            <path d="M294.5,78 C292,74 296,71.5 298,74.5 C298,70.5 303.5,70 304,73.5 C306,70.5 311,72 309.5,76" strokeWidth="1.2" />
            <path d="M298.5,86.5 C300.5,88 303.5,88 305.5,86.5" strokeWidth="1.1" />
          </Move>
          <circle cx="320" cy="79" r="9" />
          <path d="M314,72 C316,68.5 321,68 324,71" strokeWidth="1.2" />
          <path d="M316.5,82.5 C318.5,84 321.5,84 323.5,82.5" strokeWidth="1.1" />
          <path d="M315,91 C318,93.5 322,93.5 325,91" strokeWidth="1.2" />
          <path d="M293,94 C290,102 290,112 293,120" />
          <path d="M327,91 C331,98 332,108 330,120" />
          <path d="M292,120 H331" strokeWidth="1.2" strokeOpacity="0.7" />
          <Mug x={302} y={101} />
          <Mug x={315} y={100} late />
        </Move>

        {/* ── the dog, curled up asleep by the warmth ── */}
        <g>
          <Move kind="breathe" pivot="353px 120px">
            <path d="M339,120 C334,111 344,104 355,105 C366,106 371,113 368,120" />
          </Move>
          <circle cx="342" cy="114" r="5.5" />
          <path d="M340,109.5 C336,109 334,114 336,118 C338,117 340,114 341,111" strokeWidth="1.2" />
          <path d="M340,114.5 C341,115.5 342.5,115.5 343.5,114.5" strokeWidth="1" />
          <Move kind="thump" pivot="368px 117px">
            <path d="M368,117 C375,116 375,109 370,108" strokeWidth="1.4" />
          </Move>
          <text className="camp-zzz" x="350" y="100" fontSize="7" fill="#d9ccb2" stroke="none">z</text>
        </g>
      </g>
    </svg>
  )
}

// Dark-mode hero scenery: stars, shooting stars, a crescent moon, and a campfire on the sand
export default function NightBeach() {
  return (
    <div className="hidden dark:block absolute inset-0 pointer-events-none z-[1]" aria-hidden="true">
      <Stars />
      <ShootingStars />
      {/* phones/tablets hang the moon beside the date instead (Hero.jsx), where it stays clear of the text at any height */}
      <div className="night-moon hidden lg:block absolute top-[92px] right-[8%] w-12 h-12 rounded-full" />
      <div className="absolute left-1/2 -translate-x-1/2" style={{ width: 'var(--camp-width)', bottom: 'calc(var(--ocean-height) * var(--camp-lift))' }}>
        <Campfire />
      </div>
    </div>
  )
}
