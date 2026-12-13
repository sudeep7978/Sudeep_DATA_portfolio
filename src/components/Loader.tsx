import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const STEPS = ['Connecting to sources', 'Spinning up cluster', 'Running DQ checks', 'Pipeline ready']

export default function Loader({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (step >= STEPS.length - 1) {
      const t = setTimeout(onDone, 350)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setStep((s) => s + 1), 280)
    return () => clearTimeout(t)
  }, [step, onDone])

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink"
      exit={{ opacity: 0, filter: 'blur(8px)' }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-72 font-mono text-sm">
        <p className="mb-4 text-slate-500">$ airflow dags trigger portfolio</p>
        {STEPS.slice(0, step + 1).map((s, i) => (
          <motion.p key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={i === step ? 'text-neon-cyan' : 'text-slate-400'}>
            {i < step || i === STEPS.length - 1 ? '✓' : '›'} {s}
          </motion.p>
        ))}
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full bg-gradient-to-r from-neon-cyan to-neon-violet"
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>
      </div>
    </motion.div>
  )
}
