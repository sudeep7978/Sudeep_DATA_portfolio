import { animate, motion, useInView } from 'framer-motion'
import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { CompanyShowcase } from '../../data/profile'

type Migration = NonNullable<CompanyShowcase['migration']>

export default function MigrationViz({ m, accent }: { m: Migration; accent: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const [gates, setGates] = useState(0)
  const [cost, setCost] = useState(100)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (!inView) return
    const timers: ReturnType<typeof setTimeout>[] = []
    m.envs.forEach((_, i) => timers.push(setTimeout(() => setGates(i + 1), 700 * (i + 1))))
    let stop: (() => void) | undefined
    timers.push(
      setTimeout(() => {
        const c = animate(100, m.costAfterPct, { duration: 1.6, ease: 'easeInOut', onUpdate: (v) => setCost(Math.round(v)) })
        stop = () => c.stop()
      }, 700 * (m.envs.length + 1)),
    )
    return () => {
      timers.forEach(clearTimeout)
      stop?.()
    }
  }, [inView, run, m])

  const replay = () => {
    setGates(0)
    setCost(100)
    setRun((r) => r + 1)
  }
  const migrated = gates === m.envs.length

  return (
    <div ref={ref} className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 font-mono text-sm">
        <span className={`rounded-lg border px-3 py-2 transition-all duration-500 ${migrated ? 'border-red-400/30 text-red-300/70 line-through' : 'border-white/15 text-slate-200'}`}>
          {m.from}
        </span>
        <motion.span animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.2 }}>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </motion.span>
        <span
          className="rounded-lg border px-3 py-2 transition-all duration-500"
          style={{ borderColor: migrated ? accent : 'rgba(255,255,255,0.15)', color: migrated ? accent : '#cbd5e1', boxShadow: migrated ? `0 0 24px -6px ${accent}` : 'none' }}
        >
          {m.to}
        </span>
      </div>

      {/* Environment rollout with validation gates */}
      <div className="relative px-4">
        <div className="absolute left-8 right-8 top-5 h-0.5 bg-white/10" />
        <motion.div
          className="absolute left-8 top-5 h-0.5"
          style={{ background: accent, boxShadow: `0 0 10px ${accent}` }}
          animate={{ width: `calc((100% - 4rem) * ${Math.max(0, gates - 1) / (m.envs.length - 1)})` }}
          transition={{ duration: 0.6 }}
        />
        <div className="relative flex justify-between">
          {m.envs.map((env, i) => {
            const passed = i < gates
            return (
              <div key={env} className="flex flex-col items-center gap-2">
                <motion.div
                  animate={passed ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="grid h-10 w-10 place-items-center rounded-full border-2 bg-ink"
                  style={{ borderColor: passed ? accent : '#334155', color: passed ? accent : '#475569' }}
                >
                  {passed ? <Check className="h-5 w-5" /> : <span className="font-mono text-xs">{i + 1}</span>}
                </motion.div>
                <span className={`font-mono text-xs ${passed ? 'text-white' : 'text-slate-500'}`}>{env}</span>
                <span className="font-mono text-[10px] text-slate-500">{passed ? 'gate ✓' : 'pending'}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Cost bars */}
      <div className="space-y-3">
        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>Before · monthly compute</span>
            <span className="font-mono">100</span>
          </div>
          <div className="h-3 rounded-full bg-slate-500/40" />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>After · monthly compute</span>
            <span className="font-mono" style={{ color: accent }}>
              {cost}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full" style={{ width: `${cost}%`, background: `linear-gradient(90deg, #22d3ee, ${accent})` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {m.levers.map((l) => (
            <span key={l} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
              {l}
            </span>
          ))}
        </div>
        <button onClick={replay} className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <RotateCcw className="h-3.5 w-3.5" /> replay
        </button>
      </div>
      <p className="text-xs text-slate-500">Indexed to 100 · zero downstream disruption, SLAs preserved.</p>
    </div>
  )
}
