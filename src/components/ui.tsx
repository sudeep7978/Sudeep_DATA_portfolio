import { animate, motion, useInView } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Section({
  id,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  id: string
  eyebrow: string
  title: ReactNode
  subtitle?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-32">
      <Reveal>
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-neon-cyan">{eyebrow}</p>
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">{title}</h2>
        {subtitle && <p className="mt-4 max-w-2xl text-slate-400">{subtitle}</p>}
      </Reveal>
      <div className="mt-12 md:mt-16">{children}</div>
    </section>
  )
}

export function Chip({ children, tone = 'cyan' }: { children: ReactNode; tone?: 'cyan' | 'violet' | 'emerald' }) {
  const tones = {
    cyan: 'border-neon-cyan/25 bg-neon-cyan/5 text-cyan-200 hover:border-neon-cyan/60',
    violet: 'border-neon-violet/25 bg-neon-violet/5 text-violet-200 hover:border-neon-violet/60',
    emerald: 'border-neon-emerald/25 bg-neon-emerald/5 text-emerald-200 hover:border-neon-emerald/60',
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs transition-colors ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Counter({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, { duration: 1.6, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) })
    return () => controls.stop()
  }, [inView, value])

  return (
    <span ref={ref}>
      {prefix}
      {n}
      {suffix}
    </span>
  )
}

export function GithubIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  )
}

export function LinkedinIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

/** Renders a transparent logo as a CSS mask so it can be tinted, shimmered and glowed. */
export function BrandLogo({
  src,
  ratio,
  height,
  accent = '#ffffff',
  label,
  shine = true,
  className = '',
}: {
  src: string
  ratio: number
  height: number | string
  accent?: string
  label: string
  shine?: boolean
  className?: string
}) {
  const h = typeof height === 'number' ? `${height}px` : height
  return (
    <span
      role="img"
      aria-label={label}
      className={`inline-block align-middle ${className}`}
      style={{
        height: h,
        aspectRatio: String(ratio),
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        backgroundImage: shine ? `linear-gradient(110deg, #ffffff 35%, ${accent} 50%, #ffffff 65%)` : undefined,
        backgroundColor: shine ? undefined : accent,
        backgroundSize: '250% 100%',
        animation: shine ? 'sweep 4s linear infinite' : undefined,
      }}
    />
  )
}
