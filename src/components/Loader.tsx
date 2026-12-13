import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const TYPE_MS = 22
const STEP_MS = 850
const FINAL_HOLD_MS = 1100

const COMMAND = 'orchestrate run sudeepta.portfolio --env=prod --dq=strict'
const STEPS = ['Connecting to sources', 'Spinning up cluster', 'Running DQ checks', 'Pipeline ready']
const NODES = ['ingest', 'compute', 'dq', 'publish']
const NODE_X = [30, 110, 190, 270]

function MiniDag({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 300 64" className="mb-4 w-full" aria-hidden="true">
      {NODE_X.slice(0, -1).map((x, i) => {
        const live = step > i
        return (
          <g key={x}>
            <line x1={x + 16} y1={24} x2={NODE_X[i + 1] - 16} y2={24} stroke={live ? '#22d3ee' : '#1e293b'} strokeWidth="1.5" strokeDasharray="3 4" style={{ transition: 'stroke .4s' }} />
            {live &&
              [0, 0.4, 0.8].map((d) => (
                <circle key={d} r="2" fill={i === 1 ? '#d4ff3a' : '#22d3ee'}>
                  <animateMotion dur="1.2s" begin={`${d}s`} repeatCount="indefinite" path={`M${x + 16},24 L${NODE_X[i + 1] - 16},24`} />
                </circle>
              ))}
          </g>
        )
      })}
      {NODE_X.map((x, i) => {
        const done = step > i || step === STEPS.length - 1
        const running = step === i && !done
        const color = done ? '#34d399' : running ? '#22d3ee' : '#334155'
        return (
          <g key={x}>
            {running && (
              <circle cx={x} cy={24} r="14" fill="none" stroke={color} strokeWidth="1">
                <animate attributeName="r" values="12;20" dur="1s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur="1s" repeatCount="indefinite" />
              </circle>
            )}
            <rect x={x - 12} y={12} width="24" height="24" rx="6" fill="#0b1120" stroke={color} strokeWidth="1.5" style={{ transition: 'stroke .4s' }} />
            <text x={x} y={28} textAnchor="middle" fontSize="10" fill={color}>
              {done ? '✓' : running ? '●' : '○'}
            </text>
            <text x={x} y={54} textAnchor="middle" fontSize="8" fill={done || running ? '#cbd5e1' : '#475569'}>
              {NODES[i]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function Loader({ onDone }: { onDone: () => void }) {
  const [typed, setTyped] = useState(0)
  const [step, setStep] = useState(-1)
  const [rows, setRows] = useState(0)

  const typing = typed < COMMAND.length

  useEffect(() => {
    if (typing) {
      const t = setTimeout(() => setTyped((n) => n + 1), TYPE_MS)
      return () => clearTimeout(t)
    }
    if (step >= STEPS.length - 1) {
      const t = setTimeout(onDone, FINAL_HOLD_MS)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setStep((s) => s + 1), step < 0 ? 200 : STEP_MS)
    return () => clearTimeout(t)
  }, [typed, typing, step, onDone])

  useEffect(() => {
    if (step < 0) return
    const id = setInterval(() => setRows((r) => r + Math.floor(40000 + Math.random() * 90000)), 60)
    return () => clearInterval(id)
  }, [step])

  const progress = step < 0 ? 0 : ((step + 1) / STEPS.length) * 100

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-ink px-6"
      exit={{ opacity: 0, filter: 'blur(8px)' }}
      transition={{ duration: 0.6 }}
      onClick={onDone}
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative w-full max-w-sm font-mono text-sm">
        <p className="mb-5 break-words text-slate-300">
          <span className="text-neon-emerald">❯</span> {COMMAND.slice(0, typed)}
          {typing && <span className="caret ml-0.5 inline-block w-2 bg-neon-cyan">&nbsp;</span>}
        </p>

        {step >= 0 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <MiniDag step={step} />
            {STEPS.slice(0, step + 1).map((s, i) => (
              <motion.p key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={i === step ? 'text-neon-cyan' : 'text-slate-400'}>
                {i < step || i === STEPS.length - 1 ? '✓' : '›'} {s}
              </motion.p>
            ))}
            <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-neon-cyan via-neon-violet to-[#d4ff3a]"
                animate={{ width: `${progress}%` }}
                transition={{ duration: STEP_MS / 1000, ease: 'easeOut' }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-slate-500">
              <span>rows processed · {rows.toLocaleString()}</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </motion.div>
        )}
        <p className="mt-6 text-center text-[10px] text-slate-600">click to skip</p>
      </div>
    </motion.div>
  )
}
