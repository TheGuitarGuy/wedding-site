export default function Waves({ flip = false, className = '' }) {
  return (
    <div className={`w-full overflow-hidden leading-[0] ${flip ? 'rotate-180' : ''} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-full h-[60px] sm:h-[90px] block">
        <path
          d="M0,64 C180,100 360,20 540,48 C720,76 900,110 1080,84 C1260,58 1350,70 1440,60 L1440,120 L0,120 Z"
          style={{ fill: 'rgb(var(--sea-100))' }}
        />
        <path
          d="M0,84 C200,110 380,50 560,70 C740,90 920,118 1100,96 C1280,74 1360,86 1440,80 L1440,120 L0,120 Z"
          style={{ fill: 'rgb(var(--sea-200))' }}
        />
      </svg>
    </div>
  )
}
