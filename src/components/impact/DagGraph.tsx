import { useInView } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CompanyShowcase, TaskKind } from '../../data/profile'

interface Node {
  key: string
  dag: string
  label: string
  kind: TaskKind
  start: number
  end: number
  x: number
  y: number
}

type Status = 'queued' | 'running' | 'waiting' | 'success'

const W = 1000
const LANE_H = 120
const NODE_W = 150
const NODE_H = 46
const STEP_MS = 480

const STATUS_STYLE: Record<Status, { stroke: string; fill: string; text: string }> = {
  queued: { stroke: '#334155', fill: '#0f172a', text: '#64748b' },
  running: { stroke: '#22d3ee', fill: '#083344', text: '#e0f2fe' },
  waiting: { stroke: '#fbbf24', fill: '#2a1f05', text: '#fde68a' },
  success: { stroke: '#34d399', fill: '#052e1f', text: '#d1fae5' },
}

const KIND_TAG: Record<TaskKind, string> = {
  operator: 'DatabricksWheelOperator',
  sensor: 'CrossDagSensor',
  dq: 'SparkExpectations',
  publish: 'PublishOperator',
}

/** Lays out DAG lanes and simulates a run: sensors wait on upstream, operators take 2 steps. */
function schedule(orch: CompanyShowcase['orchestration']) {
  const ends = new Map<string, number>()
  const nodes: Node[] = []
  const cols = Math.max(...orch.dags.map((d) => d.tasks.length))
  const x0 = 290
  const colW = (W - x0 - NODE_W / 2 - 20) / Math.max(1, cols - 1)

  orch.dags.forEach((dag, di) => {
    let prevEnd = 0
    dag.tasks.forEach((t, ti) => {
      const key = `${dag.name}.${t.id}`
      const ups = orch.crossDeps.filter((d) => d.to === key).map((d) => ends.get(d.from) ?? 0)
      const start = t.kind === 'sensor' ? prevEnd : Math.max(prevEnd, ...ups)
      const end = t.kind === 'sensor' ? Math.max(start, ...ups) + 1 : start + 2
      ends.set(key, end)
      prevEnd = end
      nodes.push({ key, dag: dag.name, label: t.label, kind: t.kind, start, end, x: x0 + ti * colW, y: 60 + di * LANE_H })
    })
  })
  return nodes
}

function statusAt(n: Node, step: number): Status {
  if (step >= n.end) return 'success'
  if (step >= n.start) return n.kind === 'sensor' ? 'waiting' : 'running'
  return n.kind === 'sensor' ? 'waiting' : 'queued'
}

function Packets({ path, color }: { path: string; color: string }) {
  return (
    <>
      {[0, 0.25, 0.5].map((d) => (
        <circle key={d} r="3.5" fill={color} style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
          <animateMotion dur="0.9s" begin={`${d}s`} repeatCount="indefinite" path={path} />
        </circle>
      ))}
    </>
  )
}

export default function DagGraph({ orch, accent }: { orch: CompanyShowcase['orchestration']; accent: string }) {
  const nodes = useMemo(() => schedule(orch), [orch])
  const byKey = useMemo(() => new Map(nodes.map((n) => [n.key, n])), [nodes])
  const total = Math.max(...nodes.map((n) => n.end)) + 5
  const H = 60 + (orch.dags.length - 1) * LANE_H + 60

  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-80px' })
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setStep((s) => (s + 1) % total), STEP_MS)
    return () => clearInterval(t)
  }, [inView, total])

  const edges: { path: string; from: Node; to: Node; cross: boolean }[] = []
  orch.dags.forEach((dag) => {
    const lane = nodes.filter((n) => n.dag === dag.name)
    lane.slice(1).forEach((n, i) => {
      const a = lane[i]
      edges.push({ path: `M${a.x + NODE_W / 2},${a.y} L${n.x - NODE_W / 2},${n.y}`, from: a, to: n, cross: false })
    })
  })
  orch.crossDeps.forEach((d) => {
    const a = byKey.get(d.from)
    const b = byKey.get(d.to)
    if (!a || !b) return
    const path = `M${a.x},${a.y + NODE_H / 2} C${a.x},${a.y + 80} ${b.x},${b.y - 80} ${b.x},${b.y - NODE_H / 2}`
    edges.push({ path, from: a, to: b, cross: true })
  })

  const done = nodes.filter((n) => step >= n.end)
  const log = [...done].sort((a, b) => b.end - a.end).slice(0, 4)
  const finished = done.length === nodes.length

  return (
    <div ref={ref}>
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-ink/70">
        <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[760px]" role="img" aria-label="Animated cross-DAG orchestration simulation">
          <defs>
            <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="rgba(148,163,184,0.12)" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#dots)" />

          {orch.dags.map((d, i) => (
            <g key={d.name}>
              <rect x="12" y={60 + i * LANE_H - 32} width={W - 24} height="64" rx="12" fill="rgba(255,255,255,0.015)" stroke="rgba(255,255,255,0.05)" />
              <text x="30" y={60 + i * LANE_H - 4} className="font-mono" fontSize="14" fill="#e2e8f0" fontWeight="700">
                {d.name}
              </text>
              <text x="30" y={60 + i * LANE_H + 16} className="font-mono" fontSize="11" fill="#64748b">
                DAG · {d.schedule}
              </text>
            </g>
          ))}

          {edges.map((e) => {
            const lit = step >= e.from.end
            const flowing = lit && step < e.from.end + 3
            const color = e.cross ? accent : '#22d3ee'
            return (
              <g key={e.path}>
                <path
                  d={e.path}
                  fill="none"
                  stroke={lit ? color : '#334155'}
                  strokeWidth={e.cross ? 2 : 1.5}
                  strokeDasharray={e.cross ? '6 6' : undefined}
                  className={e.cross ? 'dash-flow' : undefined}
                  style={{ transition: 'stroke 0.4s' }}
                  opacity={lit ? 0.9 : 0.6}
                />
                {flowing && <Packets path={e.path} color={color} />}
              </g>
            )
          })}

          {nodes.map((n) => {
            const st = statusAt(n, step)
            const s = STATUS_STYLE[st]
            const active = st === 'running' || (st === 'waiting' && step >= n.start)
            return (
              <g key={n.key} transform={`translate(${n.x - NODE_W / 2},${n.y - NODE_H / 2})`}>
                {active && (
                  <rect width={NODE_W} height={NODE_H} rx="10" fill="none" stroke={s.stroke} strokeWidth="2">
                    <animate attributeName="opacity" values="0.9;0;0.9" dur="1.2s" repeatCount="indefinite" />
                    <animate attributeName="stroke-width" values="2;8;2" dur="1.2s" repeatCount="indefinite" />
                  </rect>
                )}
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx="10"
                  fill={s.fill}
                  stroke={s.stroke}
                  strokeWidth="1.5"
                  strokeDasharray={n.kind === 'sensor' && st === 'waiting' ? '4 3' : undefined}
                  style={{ transition: 'fill 0.4s, stroke 0.4s' }}
                />
                <text x="12" y="19" fontSize="12" fontWeight="600" fill={s.text} className="font-mono" style={{ transition: 'fill 0.4s' }}>
                  {n.label}
                </text>
                <text x="12" y="35" fontSize="9" fill="#64748b" className="font-mono">
                  {KIND_TAG[n.kind]}
                </text>
                <circle cx={NODE_W - 14} cy="14" r="5" fill={s.stroke}>
                  {active && <animate attributeName="r" values="4;6;4" dur="0.8s" repeatCount="indefinite" />}
                </circle>
                {st === 'success' && (
                  <path d={`M${NODE_W - 17},14 l2,2.5 l4,-4.5`} stroke="#052e1f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                )}
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="min-h-[104px] rounded-xl border border-white/10 bg-black/30 p-4 font-mono text-xs">
          {log.length === 0 && <p className="text-slate-500">[scheduler] waiting for upstream data…</p>}
          {log.map((n) => (
            <p key={n.key} className="truncate text-slate-300">
              <span className="text-slate-500">[t+{String(n.end).padStart(2, '0')}]</span>{' '}
              <span className={n.kind === 'sensor' ? 'text-amber-300' : 'text-emerald-300'}>✓</span> {n.key}
              {n.kind === 'sensor' && <span className="text-amber-300"> · upstream ready → released</span>}
              {n.kind === 'dq' && <span className="text-emerald-300"> · rules passed</span>}
            </p>
          ))}
        </div>
        <div className="flex flex-wrap items-start gap-3 text-xs md:flex-col md:gap-2">
          {(['queued', 'waiting', 'running', 'success'] as Status[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-2 text-slate-400">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_STYLE[s].stroke }} /> {s}
            </span>
          ))}
          <span className={`font-mono ${finished ? 'text-emerald-300' : 'text-cyan-300'}`}>
            {done.length}/{nodes.length} tasks {finished ? '· run complete' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
