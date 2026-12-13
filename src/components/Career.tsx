import { motion, useScroll } from 'framer-motion'
import { Award, Briefcase, GraduationCap } from 'lucide-react'
import { useRef } from 'react'
import { profile } from '../data/profile'
import { BrandLogo, Chip, Section } from './ui'

export function Experience() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] })

  return (
    <Section
      id="experience"
      eyebrow="06 · experience"
      title={
        <>
          Where I've <span className="text-gradient">delivered</span>
        </>
      }
    >
      <div ref={ref} className="relative pl-8 md:pl-12">
        <div className="absolute left-2 top-0 h-full w-0.5 bg-white/10 md:left-4" />
        <motion.div style={{ scaleY: scrollYProgress }} className="absolute left-2 top-0 h-full w-0.5 origin-top bg-gradient-to-b from-neon-cyan via-neon-violet to-neon-emerald md:left-4" />

        {profile.experience.map((r) => (
          <motion.article
            key={r.company + r.period}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <span className="absolute -left-[31px] top-6 grid h-6 w-6 place-items-center rounded-full border-2 border-neon-cyan bg-ink md:-left-[39px]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-neon-cyan" />
            </span>
            <div className="glass p-6 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-2xl font-bold text-white">
                    <Briefcase className="h-5 w-5 text-neon-cyan" /> {r.role}
                  </h3>
                  <p className="mt-1 text-slate-300">
                    {r.company} <span className="text-slate-500">·</span> {r.clientLogo ? (
                      <BrandLogo src={r.clientLogo.src} ratio={r.clientLogo.ratio} height={20} accent="#d4ff3a" label={r.client} className="-mt-1" />
                    ) : (
                      <span className="font-semibold text-neon-amber">{r.client}</span>
                    )}
                  </p>
                </div>
                <div className="text-right font-mono text-xs text-slate-400">
                  <p>{r.period}</p>
                  <p>{r.location}</p>
                </div>
              </div>
              <p className="mt-3 text-sm italic text-slate-400">{r.context}</p>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {r.highlights.map((h) => (
                  <div key={h.label} className="rounded-xl border border-white/10 bg-ink/60 p-3 text-center">
                    <p className="text-gradient text-2xl font-extrabold md:text-3xl">{h.metric}</p>
                    <p className="mt-1 text-[11px] leading-tight text-slate-400 md:text-xs">{h.label}</p>
                  </div>
                ))}
              </div>

              <ul className="mt-6 space-y-3">
                {r.bullets.map((b, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    className="flex gap-3 text-slate-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-cyan" />
                    <span>{b}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                {r.stack.map((s) => (
                  <Chip key={s} tone="violet">
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </Section>
  )
}

export function Credentials() {
  return (
    <Section
      id="credentials"
      eyebrow="07 · credentials"
      title={
        <>
          Certifications & <span className="text-gradient">education</span>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {profile.credentials.map((c, i) => {
          const Icon = c.kind === 'cert' ? Award : GraduationCap
          const featured = i === 0
          return (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 20, rotateY: -20 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.5 }}
              whileHover={{ y: -4 }}
              style={{ transformPerspective: 800 }}
              className={`glass shine p-5 ${featured ? 'border-neon-amber/40 sm:col-span-2 lg:row-span-1' : ''}`}
            >
              <Icon className={`h-6 w-6 ${featured ? 'text-neon-amber' : c.kind === 'cert' ? 'text-neon-cyan' : 'text-neon-violet'}`} />
              <h3 className={`mt-3 font-semibold text-white ${featured ? 'text-lg' : 'text-sm'}`}>{c.title}</h3>
              <p className="mt-1 text-xs text-slate-400">
                {c.issuer}
                {c.period && ` · ${c.period}`}
              </p>
            </motion.div>
          )
        })}
      </div>
    </Section>
  )
}
