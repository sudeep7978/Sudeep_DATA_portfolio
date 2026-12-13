import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, GitBranch, Gauge, ShieldCheck } from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { profile, type CompanyShowcase } from '../../data/profile'
import { BrandLogo, GithubIcon, Reveal, Section } from '../ui'
import DagGraph from './DagGraph'
import DqFlow from './DqFlow'
import MigrationViz from './MigrationViz'

const PILLAR_ICONS = [GitBranch, Gauge, ShieldCheck]

function Panel({ eyebrow, title, text, children, accent }: { eyebrow: string; title: string; text?: string; children: ReactNode; accent: string }) {
  return (
    <Reveal>
      <div className="glass p-5 md:p-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: accent }}>
          {eyebrow}
        </p>
        <h3 className="mt-2 text-2xl font-bold text-white md:text-3xl">{title}</h3>
        {text && <p className="mt-2 max-w-3xl text-slate-400">{text}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </Reveal>
  )
}

function LogoMark({ c, logo }: { c: CompanyShowcase; logo: NonNullable<CompanyShowcase['logo']> }) {
  return (
    <motion.div className="relative" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
      {/* volt halo that breathes behind the swoosh */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-3xl"
        style={{ background: `radial-gradient(closest-side, ${c.accent}40, transparent)` }}
        animate={{ opacity: [0.35, 0.8, 0.35], scale: [0.9, 1.08, 0.9] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* swoosh draws in left → right, like a stroke */}
      <motion.div
        variants={{
          hidden: { clipPath: 'inset(-40% 100% -40% -40%)', x: -40, skewX: -10, opacity: 0 },
          show: { clipPath: 'inset(-40% -40% -40% -40%)', x: 0, skewX: 0, opacity: 1, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
        }}
        whileHover={{ scale: 1.04, rotate: -2 }}
        style={{ filter: `drop-shadow(0 0 28px ${c.accent}55)` }}
      >
        <BrandLogo src={logo.src} ratio={logo.ratio} height="clamp(5.5rem, 18vw, 10rem)" accent={c.accent} label={`${c.name} logo`} />
      </motion.div>
      {/* speed streaks trailing off the swoosh tip */}
      <svg className="pointer-events-none absolute -right-4 top-[38%] h-16 w-[45%] md:-right-24" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.path
            key={i}
            d={`M0,${30 + i * 10} C100,${26 + i * 8} 200,${14 + i * 6} 300,${4 + i * 4}`}
            stroke={i === 0 ? c.accent : i === 1 ? '#22d3ee' : '#a78bfa'}
            strokeWidth={2.5 - i * 0.7}
            fill="none"
            strokeLinecap="round"
            strokeDasharray="60 240"
            initial={{ strokeDashoffset: 300, opacity: 0 }}
            animate={{ strokeDashoffset: [300, -300], opacity: [0, 0.9 - i * 0.2, 0] }}
            transition={{ duration: 2.2, delay: 1 + i * 0.25, repeat: Infinity, repeatDelay: 1.5, ease: 'easeOut' }}
          />
        ))}
      </svg>
    </motion.div>
  )
}

function Wordmark({ c }: { c: CompanyShowcase }) {
  if (c.logo) return <LogoMark c={c} logo={c.logo} />
  return (
    <div className="relative">
      <motion.h3
        initial={{ opacity: 0, x: -60, skewX: -12 }}
        whileInView={{ opacity: 1, x: 0, skewX: -8 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="select-none bg-clip-text text-[22vw] font-black italic leading-none tracking-tighter text-transparent sm:text-9xl md:text-[11rem]"
        style={{
          backgroundImage: `linear-gradient(110deg, #ffffff 35%, ${c.accent} 50%, #ffffff 65%)`,
          backgroundSize: '250% 100%',
          animation: 'sweep 4s linear infinite',
          filter: `drop-shadow(0 0 40px ${c.accent}33)`,
        }}
      >
        {c.name}
      </motion.h3>
      {/* speed streaks */}
      <svg className="pointer-events-none absolute -bottom-2 left-0 h-10 w-full" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.path
            key={i}
            d={`M0,${10 + i * 10} C200,${14 + i * 10} 400,${4 + i * 8} 600,${2 + i * 6}`}
            stroke={i === 0 ? c.accent : i === 1 ? '#22d3ee' : '#a78bfa'}
            strokeWidth={3 - i}
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 0.8 - i * 0.2 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.4 + i * 0.15, ease: 'easeOut' }}
          />
        ))}
      </svg>
    </div>
  )
}

function CompanyView({ c }: { c: CompanyShowcase }) {
  return (
    <div className="space-y-8" style={{ '--accent': c.accent } as CSSProperties}>
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-transparent p-6 md:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full blur-3xl" style={{ background: `${c.accent}1f` }} />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <Wordmark c={c} />
          <div className="font-mono text-xs text-slate-400 sm:text-right">
            <p>{c.period}</p>
            {c.via && <p>via {c.via}</p>}
          </div>
        </div>
        <p className="relative mt-6 font-semibold" style={{ color: c.accent }}>
          {c.role}
        </p>
        <p className="relative mt-2 max-w-3xl text-lg text-slate-300">{c.headline}</p>

        <div className="relative mt-8 grid gap-4 md:grid-cols-3">
          {c.pillars.map((p, i) => {
            const Icon = PILLAR_ICONS[i % PILLAR_ICONS.length]
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.12 }}
                whileHover={{ y: -6 }}
                className="shine rounded-2xl border border-white/10 bg-ink/70 p-5 transition-colors hover:border-[var(--accent)]"
              >
                <Icon className="h-5 w-5" style={{ color: c.accent }} />
                <p className="mt-3 text-2xl font-extrabold text-white">{p.metric}</p>
                <p className="text-sm font-semibold text-slate-200">{p.title}</p>
                <p className="mt-2 text-sm text-slate-400">{p.text}</p>
              </motion.div>
            )
          })}
        </div>
      </div>

      <Panel eyebrow="end-to-end ownership" title={c.orchestration.title} text={c.orchestration.text} accent={c.accent}>
        <DagGraph orch={c.orchestration} accent={c.accent} />
      </Panel>

      <div className="space-y-8">
        {c.migration && (
          <Panel eyebrow="cost & platform" title={c.migration.title} text={c.migration.text} accent={c.accent}>
            <MigrationViz m={c.migration} accent={c.accent} />
          </Panel>
        )}
        {c.openSource && (
          <Panel eyebrow={`open source · ${c.name}`} title={c.openSource.name} text={c.openSource.summary} accent={c.accent}>
            <DqFlow accent={c.accent} rules={c.openSource.rules} />
            <ul className="mt-6 space-y-3">
              {c.openSource.bullets.map((b) => (
                <li key={b} className="flex gap-3 text-sm text-slate-300">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c.accent }} />
                  {b}
                </li>
              ))}
            </ul>
            <a
              href={c.openSource.href}
              target="_blank"
              rel="noreferrer"
              className="group mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm text-white transition-colors hover:border-[var(--accent)]"
            >
              <GithubIcon className="h-4 w-4" /> View on GitHub
              <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </Panel>
        )}
      </div>
    </div>
  )
}

export default function Impact() {
  const companies = profile.companies
  const [active, setActive] = useState(0)

  return (
    <Section
      id="impact"
      eyebrow="01 · where I make impact"
      title={
        <>
          Engineering at <span className="text-gradient">enterprise scale</span>
        </>
      }
      subtitle="Live simulations of the systems I own — not screenshots."
    >
      {companies.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {companies.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setActive(i)}
              className={`relative rounded-xl px-5 py-2 font-bold italic tracking-tight transition-colors ${i === active ? 'text-ink' : 'text-slate-400 hover:text-white'}`}
            >
              {i === active && <motion.span layoutId="company-pill" className="absolute inset-0 -z-10 rounded-xl" style={{ background: c.accent }} />}
              {c.logo ? <BrandLogo src={c.logo.src} ratio={c.logo.ratio} height={22} accent={i === active ? '#0b1120' : '#94a3b8'} shine={false} label={c.name} /> : c.name}
            </button>
          ))}
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.div key={companies[active].id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
          <CompanyView c={companies[active]} />
        </motion.div>
      </AnimatePresence>
    </Section>
  )
}
