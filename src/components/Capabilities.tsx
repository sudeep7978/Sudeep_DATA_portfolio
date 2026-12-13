import { motion } from 'framer-motion'
import { Cpu, Database, GitBranch, Layers, ShieldCheck, Shuffle } from 'lucide-react'
import type { ComponentType } from 'react'
import { profile, type Capability } from '../data/profile'
import { Counter, Section } from './ui'

const ICONS: Record<Capability['icon'], ComponentType<{ className?: string }>> = {
  ingest: Database,
  transform: Shuffle,
  orchestrate: GitBranch,
  model: Layers,
  quality: ShieldCheck,
  cost: Cpu,
}

export function Capabilities() {
  return (
    <Section
      id="what-i-do"
      eyebrow="03 · what a data engineer does"
      title={
        <>
          Turning raw data into <span className="text-gradient">trusted products</span>
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {profile.capabilities.map((c, i) => {
          const Icon = ICONS[c.icon]
          return (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              whileHover={{ y: -6 }}
              className="glass shine group p-6 transition-colors hover:border-neon-cyan/40"
            >
              <motion.div
                className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-neon-cyan/20 to-neon-violet/20 text-neon-cyan"
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <Icon className="h-6 w-6" />
              </motion.div>
              <h3 className="text-lg font-semibold text-white">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{c.text}</p>
            </motion.div>
          )
        })}
      </div>
    </Section>
  )
}

export function Skills() {
  return (
    <Section
      id="skills"
      eyebrow="04 · superpowers"
      title={
        <>
          My <span className="text-gradient">toolkit</span>
        </>
      }
      subtitle="The stack I use daily to run an enterprise data platform."
    >
      <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {profile.stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass p-5 text-center"
          >
            <p className="text-gradient text-4xl font-extrabold md:text-5xl">
              <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
            </p>
            <p className="mt-2 text-xs text-slate-400 md:text-sm">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {profile.skills.map((g, gi) => (
          <motion.div
            key={g.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: gi * 0.06 }}
            className="glass p-6"
          >
            <h3 className="mb-4 font-mono text-sm uppercase tracking-wider text-neon-violet">{g.title}</h3>
            <motion.div
              className="flex flex-wrap gap-2"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.2 } } }}
            >
              {g.skills.map((s) => (
                <motion.span
                  key={s}
                  variants={{ hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1 } }}
                  whileHover={{ scale: 1.08 }}
                  className="cursor-default rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200 transition-colors hover:border-neon-cyan/50 hover:text-white"
                >
                  {s}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
