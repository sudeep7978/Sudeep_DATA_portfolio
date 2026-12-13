import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Activity, Boxes, Database, Radio, ShieldCheck, Sparkles, Workflow } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { profile } from '../data/profile'
import { Chip, Reveal, Section } from './ui'

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  sources: Radio,
  ingest: Database,
  lakehouse: Boxes,
  transform: Sparkles,
  quality: ShieldCheck,
  serve: Activity,
}

function Connector({ active }: { active: boolean }) {
  const packets = [0, 0.6, 1.2]
  return (
    <>
      {/* horizontal (desktop) */}
      <div className="relative mx-1 hidden h-0.5 min-w-6 flex-1 self-center overflow-hidden rounded bg-white/10 md:block">
        <div className={`absolute inset-0 bg-gradient-to-r from-neon-cyan/40 to-neon-violet/40 transition-opacity ${active ? 'opacity-100' : 'opacity-40'}`} />
        {packets.map((d) => (
          <span key={d} className="packet-x absolute -top-[3px] h-2 w-2 rounded-full bg-neon-cyan shadow-[0_0_10px_#22d3ee]" style={{ animationDelay: `${d}s` }} />
        ))}
      </div>
      {/* vertical (mobile) */}
      <div className="relative mx-auto h-10 w-0.5 overflow-hidden rounded bg-white/10 md:hidden">
        {packets.map((d) => (
          <span key={d} className="packet-y absolute -left-[3px] h-2 w-2 rounded-full bg-neon-cyan shadow-[0_0_10px_#22d3ee]" style={{ animationDelay: `${d}s` }} />
        ))}
      </div>
    </>
  )
}

function LiveMetrics() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [rows, setRows] = useState(1_284_391_022)
  const [dq, setDq] = useState(99.97)

  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => {
      setRows((r) => r + Math.floor(20_000 + Math.random() * 60_000))
      setDq(99.9 + Math.random() * 0.09)
    }, 120)
    return () => clearInterval(t)
  }, [inView])

  const cells = [
    { label: 'rows processed', value: rows.toLocaleString('en-US'), tone: 'text-neon-cyan' },
    { label: 'DQ pass rate', value: `${dq.toFixed(2)}%`, tone: 'text-neon-emerald' },
    { label: 'SLA status', value: 'ON TRACK', tone: 'text-neon-emerald' },
    { label: 'compute vs. baseline', value: '~50% ↓', tone: 'text-neon-violet' },
  ]

  return (
    <div ref={ref} className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
      {cells.map((c) => (
        <div key={c.label} className="glass px-4 py-3">
          <p className={`font-mono text-lg font-bold tabular-nums ${c.tone}`}>{c.value}</p>
          <p className="text-xs uppercase tracking-wider text-slate-500">{c.label}</p>
        </div>
      ))}
    </div>
  )
}

export default function Pipeline() {
  const stages = profile.pipeline
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!auto) return
    const t = setInterval(() => setActive((a) => (a + 1) % stages.length), 3200)
    return () => clearInterval(t)
  }, [auto, stages.length])

  const select = (i: number) => {
    setAuto(false)
    setActive(i)
  }
  const stage = stages[active]

  return (
    <Section
      id="pipeline"
      eyebrow="02 · how I build"
      title={
        <>
          The pipeline I <span className="text-gradient">engineer</span>
        </>
      }
      subtitle="From raw events to trusted, governed data products. Click any stage to see the tools I use and what I've shipped there."
    >
      <Reveal>
        <div className="glass relative p-5 md:p-8">
          <div className="flex flex-col md:flex-row md:items-stretch">
            {stages.map((s, i) => {
              const Icon = ICONS[s.id] ?? Database
              const isActive = i === active
              return (
                <div key={s.id} className={`flex flex-col md:flex-row ${i < stages.length - 1 ? 'md:flex-1' : ''}`}>
                  <motion.button
                    onClick={() => select(i)}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    className={`relative flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors md:w-28 md:shrink-0 md:flex-col lg:w-32 md:justify-center md:text-center ${
                      isActive ? 'border-neon-cyan/70 bg-neon-cyan/10' : 'border-white/10 bg-ink-2/60 hover:border-white/25'
                    }`}
                    aria-pressed={isActive}
                  >
                    {isActive && (
                      <motion.span layoutId="stage-glow" className="absolute inset-0 -z-10 rounded-xl shadow-[0_0_40px_-5px_#22d3ee]" />
                    )}
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${isActive ? 'bg-neon-cyan text-ink' : 'bg-white/5 text-neon-cyan'}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">{s.name}</span>
                      <span className="block font-mono text-[10px] leading-tight text-slate-500">{s.short}</span>
                    </span>
                  </motion.button>
                  {i < stages.length - 1 && <Connector active={i < active || auto} />}
                </div>
              )
            })}
          </div>

          {/* Orchestration layer spanning every stage */}
          <div className="relative mt-6 rounded-xl bg-neon-violet/5 px-4 py-3">
            <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <rect
                x="1"
                y="1"
                rx="12"
                style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)' }}
                fill="none"
                stroke="#a78bfa"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                className="dash-flow"
                opacity="0.6"
              />
            </svg>
            <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-violet-200">
                <Workflow className="h-4 w-4" /> {profile.orchestration.title}
              </span>
              {profile.orchestration.points.map((p) => (
                <span key={p} className="font-mono text-xs text-slate-400">
                  · {p}
                </span>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="mt-6 grid gap-6 rounded-xl border border-white/10 bg-ink/60 p-5 md:grid-cols-[1fr_1fr]"
            >
              <div>
                <p className="font-mono text-xs text-neon-cyan">
                  stage {active + 1}/{stages.length}
                </p>
                <h3 className="mt-1 text-xl font-bold text-white">{stage.name}</h3>
                <p className="mt-2 text-slate-400">{stage.detail}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {stage.tools.map((t) => (
                    <Chip key={t}>{t}</Chip>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-neon-emerald/20 bg-neon-emerald/5 p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-neon-emerald">what I shipped</p>
                <p className="mt-2 text-slate-200">{stage.impact}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
      <LiveMetrics />
    </Section>
  )
}
