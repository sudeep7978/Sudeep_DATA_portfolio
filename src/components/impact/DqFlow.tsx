import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

const GOOD = 'M150,110 L420,110 L580,110 L850,110'
const BAD = 'M150,110 L420,110 L580,110 C640,110 650,215 720,215'
const DOTS = 18
const DUR = 3.6

/** Rows flow through Spark Expectations: valid rows reach gold, failures go to the error table and alert owners. */
export default function DqFlow({ accent, rules }: { accent: string; rules: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [counts, setCounts] = useState({ pass: 0, fail: 0 })

  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => {
      setCounts((c) => ({ pass: c.pass + 1200 + Math.floor(Math.random() * 400), fail: c.fail + (Math.random() < 0.35 ? 1 : 0) }))
    }, 200)
    return () => clearInterval(t)
  }, [inView])

  return (
    <div ref={ref}>
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-ink/70">
        <svg viewBox="0 0 1000 260" className="min-w-[640px]" role="img" aria-label="Data quality flow through Spark Expectations">
          <path d={GOOD} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="2" />
          <path d={BAD} fill="none" stroke="rgba(248,113,113,0.25)" strokeWidth="2" strokeDasharray="4 6" className="dash-flow" />

          {Array.from({ length: DOTS }, (_, i) => {
            const bad = i % 6 === 3
            const color = bad ? '#f87171' : i % 2 ? '#22d3ee' : accent
            return (
              <circle key={i} r={bad ? 5 : 4} fill={color} style={{ filter: `drop-shadow(0 0 5px ${color})` }}>
                <animateMotion dur={`${DUR}s`} begin={`${(i * DUR) / DOTS}s`} repeatCount="indefinite" path={bad ? BAD : GOOD} />
              </circle>
            )
          })}

          <rect x="20" y="84" width="130" height="52" rx="10" fill="#0f172a" stroke="#334155" />
          <text x="85" y="106" textAnchor="middle" fontSize="12" fill="#e2e8f0" className="font-mono">silver</text>
          <text x="85" y="123" textAnchor="middle" fontSize="10" fill="#64748b" className="font-mono">incoming rows</text>

          <rect x="420" y="66" width="160" height="88" rx="14" fill="#0b1120" stroke={accent} strokeWidth="1.5">
            <animate attributeName="stroke-opacity" values="1;0.4;1" dur="1.6s" repeatCount="indefinite" />
          </rect>
          <text x="500" y="96" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" className="font-mono">Spark</text>
          <text x="500" y="113" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" className="font-mono">Expectations</text>
          <text x="500" y="136" textAnchor="middle" fontSize="9" fill={accent} className="font-mono">{rules.join(' ')}</text>

          <rect x="850" y="84" width="130" height="52" rx="10" fill="#052e1f" stroke="#34d399" />
          <text x="915" y="106" textAnchor="middle" fontSize="12" fill="#d1fae5" className="font-mono">gold</text>
          <text x="915" y="123" textAnchor="middle" fontSize="10" fill="#6ee7b7" className="font-mono">trusted ✓</text>

          <rect x="720" y="192" width="130" height="46" rx="10" fill="#2a0f12" stroke="#f87171" />
          <text x="785" y="212" textAnchor="middle" fontSize="12" fill="#fecaca" className="font-mono">error table</text>
          <text x="785" y="228" textAnchor="middle" fontSize="10" fill="#f87171" className="font-mono">quarantined</text>
          <g transform="translate(885,215)">
            <circle r="14" fill="none" stroke="#fbbf24" strokeWidth="1.5">
              <animate attributeName="r" values="10;22;10" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0;0.8" dur="1.8s" repeatCount="indefinite" />
            </circle>
            <circle r="5" fill="#fbbf24" />
          </g>
          <text x="905" y="219" fontSize="10" fill="#fde68a" className="font-mono">notify owners</text>
          <text x="610" y="40" textAnchor="middle" fontSize="10" fill="#64748b" className="font-mono">
            observability layer: stats → reports → alerts
          </text>
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs">
        <span className="text-emerald-300">rows passed: {counts.pass.toLocaleString('en-US')}</span>
        <span className="text-red-300">rows quarantined: {counts.fail}</span>
        <span className="text-amber-300">alerts sent: {Math.ceil(counts.fail / 3)}</span>
        <span className="text-slate-500">· simulated</span>
      </div>
    </div>
  )
}
