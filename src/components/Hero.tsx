import { motion } from 'framer-motion'
import { ArrowDown, BadgeCheck, Download, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import PipelineCanvas from './PipelineCanvas'
import { GithubIcon, LinkedinIcon, BrandLogo } from './ui'

function useTypewriter(words: string[]) {
  const [text, setText] = useState('')
  const [i, setI] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[i % words.length]
    const done = !deleting && text === word
    const empty = deleting && text === ''
    const delay = done ? 1600 : deleting ? 35 : 70
    const t = setTimeout(() => {
      if (done) setDeleting(true)
      else if (empty) {
        setDeleting(false)
        setI((v) => v + 1)
      } else setText(word.slice(0, text.length + (deleting ? -1 : 1)))
    }, delay)
    return () => clearTimeout(t)
  }, [text, deleting, i, words])

  return text
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function Hero() {
  const typed = useTypewriter(profile.roles)

  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden">
      <PipelineCanvas />
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

      <motion.div
        className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}
      >
        <motion.div variants={item} className="mb-6 flex flex-wrap items-center gap-3">
          <span className="glass inline-flex items-center gap-2 !rounded-full px-4 py-1.5 text-xs text-emerald-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-emerald opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-neon-emerald" />
            </span>
            All pipelines healthy
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin className="h-3.5 w-3.5" /> {profile.location}
          </span>
        </motion.div>

        <motion.h1 variants={item} className="text-5xl font-extrabold tracking-tight text-white sm:text-7xl md:text-8xl">
          {profile.name.split(' ')[0]} <span className="text-gradient">{profile.name.split(' ').slice(1).join(' ')}</span>
        </motion.h1>

        <motion.p variants={item} className="mt-5 h-9 font-mono text-xl text-neon-cyan sm:text-2xl">
          <span className="text-slate-500">&gt; </span>
          {typed}
          <span className="caret ml-0.5 inline-block w-2.5 bg-neon-cyan">&nbsp;</span>
        </motion.p>

        <motion.p variants={item} className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
          {profile.tagline}
        </motion.p>

        <motion.div variants={item} className="mt-6 flex flex-wrap gap-3">
          <a href="#impact" className="inline-flex items-center gap-2 rounded-lg border border-[#d4ff3a]/40 bg-[#d4ff3a]/10 px-3 py-2 text-sm text-[#e9ff9e] transition-colors hover:bg-[#d4ff3a]/20">
            {profile.current.title} <span className="text-[#d4ff3a]/60">@</span>
            <BrandLogo src={profile.current.logo.src} ratio={profile.current.logo.ratio} height={18} accent="#d4ff3a" label={profile.current.company} />
          </a>
          <span className="inline-flex items-center gap-2 rounded-lg border border-neon-amber/30 bg-neon-amber/5 px-3 py-2 text-sm text-amber-200">
            <BadgeCheck className="h-4 w-4" /> {profile.badge}
          </span>
        </motion.div>

        <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#pipeline"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-violet px-6 py-3 font-semibold text-ink shadow-lg shadow-cyan-500/20 transition-transform hover:scale-[1.03]"
          >
            Explore my pipeline <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </a>
          <a
            href={profile.resume}
            download="Sudeepta_Pal_Resume.pdf"
            className="glass inline-flex items-center gap-2 px-6 py-3 font-semibold text-white transition-colors hover:border-neon-cyan/50"
          >
            <Download className="h-4 w-4" /> Resume
          </a>
          <div className="flex items-center gap-2">
            <a href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="glass p-3 text-slate-300 transition-colors hover:text-white">
              <GithubIcon />
            </a>
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="glass p-3 text-slate-300 transition-colors hover:text-white">
              <LinkedinIcon />
            </a>
          </div>
        </motion.div>
      </motion.div>

      <motion.a
        href="#pipeline"
        aria-label="Scroll down"
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 text-slate-500 sm:block"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        <div className="flex h-10 w-6 justify-center rounded-full border border-slate-600 pt-2">
          <div className="h-2 w-1 rounded-full bg-neon-cyan" />
        </div>
      </motion.a>
    </section>
  )
}
