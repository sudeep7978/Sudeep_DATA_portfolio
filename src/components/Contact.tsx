import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, CircleCheck, Download, Loader2, Mail, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { GithubIcon, LinkedinIcon, Reveal, Section } from './ui'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const YEAR = new Date().getFullYear()

export function Contact() {
  const [status, setStatus] = useState<Status>('idle')

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('sending')
    const data = new FormData(e.currentTarget)
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data as unknown as Record<string, string>).toString(),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  const input =
    'w-full rounded-xl border border-white/10 bg-ink/60 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-neon-cyan/60 focus:ring-2 focus:ring-neon-cyan/20'

  return (
    <Section
      id="contact"
      eyebrow="08 · contact"
      title={
        <>
          Let's build something <span className="text-gradient">reliable</span>
        </>
      }
      subtitle="Data platform roles, collaborations, or just talking Spark and Airflow — my inbox is open."
    >
      <div className="grid gap-6 md:grid-cols-[1fr_1.3fr]">
        <Reveal className="space-y-4">
          {[
            { href: `mailto:${profile.email}`, label: profile.email, icon: <Mail className="h-5 w-5" /> },
            { href: profile.links.linkedin, label: 'LinkedIn', icon: <LinkedinIcon /> },
            { href: profile.links.github, label: 'GitHub', icon: <GithubIcon /> },
            { href: profile.resume, label: 'Download resume (PDF)', icon: <Download className="h-5 w-5" />, download: true },
          ].map((l) => (
            <motion.a
              key={l.label}
              href={l.href}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              download={l.download ? 'Sudeepta_Pal_Resume.pdf' : undefined}
              whileHover={{ x: 6 }}
              className="glass flex items-center gap-4 p-4 text-slate-300 transition-colors hover:border-neon-cyan/40 hover:text-white"
            >
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-neon-cyan/10 text-neon-cyan">{l.icon}</span>
              <span className="break-all">{l.label}</span>
            </motion.a>
          ))}
        </Reveal>

        <Reveal delay={0.1}>
          <div className="glass relative min-h-[360px] p-6">
            <AnimatePresence mode="wait">
              {status === 'sent' ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
                    <CircleCheck className="h-16 w-16 text-neon-emerald" />
                  </motion.div>
                  <p className="mt-4 text-xl font-semibold text-white">Message delivered</p>
                  <p className="mt-1 font-mono text-sm text-slate-400">status=SUCCESS · I'll reply soon</p>
                </motion.div>
              ) : (
                <motion.form key="form" name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={onSubmit} exit={{ opacity: 0 }} className="space-y-4">
                  <input type="hidden" name="form-name" value="contact" />
                  <p hidden>
                    <label>
                      Don't fill this out: <input name="bot-field" />
                    </label>
                  </p>
                  <input required name="name" placeholder="Your name" className={input} aria-label="Your name" />
                  <input required type="email" name="email" placeholder="you@company.com" className={input} aria-label="Email" />
                  <textarea required name="message" rows={5} placeholder="What are you working on?" className={input} aria-label="Message" />
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-violet px-6 py-3 font-semibold text-ink transition-transform hover:scale-[1.01] disabled:opacity-70"
                  >
                    {status === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {status === 'sending' ? 'Sending…' : 'Send message'}
                  </button>
                  {status === 'error' && (
                    <p className="text-sm text-red-400">
                      Something went wrong — please email me directly at {profile.email}.
                    </p>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:px-8">
        <p>
          © {YEAR} {profile.name} · Built with React, TypeScript & a lot of DAGs
        </p>
        <a href="#top" className="glass inline-flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white">
          <ArrowUp className="h-4 w-4" /> Back to top
        </a>
      </div>
    </footer>
  )
}
