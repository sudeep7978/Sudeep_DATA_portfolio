import { AnimatePresence, motion, useInView } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Section } from './ui'

interface Snippet {
  file: string
  lang: 'python' | 'sql'
  code: string
  output: string[]
}

const SNIPPETS: Snippet[] = [
  {
    file: 'inventory_dag.py',
    lang: 'python',
    code: `from platform.operators import DatabricksWheelOperator
from platform.sensors import CrossDagDependencySensor

with DAG("inventory_daily", schedule="@daily", catchup=False) as dag:
    # gate on upstream readiness — never run on partial data
    wait = CrossDagDependencySensor(
        task_id="wait_for_orders",
        upstream_dag="orders_ingest",
        mode="reschedule",
    )
    build = DatabricksWheelOperator(
        task_id="build_inventory_gold",
        package="inventory_etl",
        entry_point="run",
        cluster_profile="graviton-standard",
    )
    wait >> build`,
    output: [
      '[sensor] orders_ingest @ 2026-12-14 → SUCCESS',
      '[submit] runtime=15.4 LTS · instance=m7gd.2xlarge (Graviton)',
      '[run]    build_inventory_gold ✓ 6m 42s',
      '[cost]   ~50% below Spark Submit baseline',
    ],
  },
  {
    file: 'dq_rules.py',
    lang: 'python',
    code: `from spark_expectations.core.expectations import SparkExpectations

se = SparkExpectations(
    product_id="inventory",
    rules_df=rules_df,
    stats_table="dq.inventory_stats",
    stats_streaming_options={"se.enable.streaming": False},
)

@se.with_expectations(
    target_table="gold.inventory_snapshot",
    write_to_table=True,
    user_conf={"se.notifications.on.fail": True},
)
def build_snapshot():
    return spark.table("silver.inventory").filter("qty >= 0")`,
    output: [
      '[dq] row rules      12/12 passed',
      '[dq] agg rules       4/4 passed',
      '[dq] pass rate      99.98%',
      '[notify] report published → owners notified',
    ],
  },
  {
    file: 'optimize.sql',
    lang: 'sql',
    code: `-- compact small files & co-locate hot keys
OPTIMIZE gold.inventory_snapshot
ZORDER BY (store_id, product_id);

-- document published data
ALTER TABLE gold.inventory_snapshot
ALTER COLUMN on_hand_qty COMMENT 'Units on hand at EOD';

SELECT region, SUM(on_hand_qty) AS units
FROM gold.inventory_snapshot
WHERE snapshot_date = current_date()
GROUP BY region;`,
    output: [
      'numFilesRemoved: 18,412 · numFilesAdded: 96',
      'region | units',
      'NA     | 48,201,337',
      'EMEA   | 31,094,882',
    ],
  },
]

const PY_KW = /\b(from|import|with|as|def|return|for|in|if|else|True|False|None|and|or|not)\b/
const SQL_KW = /\b(SELECT|FROM|WHERE|GROUP|BY|OPTIMIZE|ZORDER|ALTER|TABLE|COLUMN|COMMENT|SUM|AS)\b/

/** Tiny tokenizer: comments, strings, decorators, keywords, numbers. */
function highlight(line: string, lang: Snippet['lang']) {
  const kw = lang === 'sql' ? SQL_KW : PY_KW
  const comment = lang === 'sql' ? '--' : '#'
  const ci = line.indexOf(comment)
  const code = ci >= 0 ? line.slice(0, ci) : line
  const rest = ci >= 0 ? line.slice(ci) : ''
  const parts = code.split(/("[^"]*"?|'[^']*'?|@\w+(?:\.\w+)*|\b\w+\b)/g)

  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null
        let cls = 'text-slate-300'
        if (/^["']/.test(p)) cls = 'text-emerald-300'
        else if (p.startsWith('@')) cls = 'text-amber-300'
        else if (new RegExp(`^${kw.source}$`).test(p)) cls = 'text-violet-400'
        else if (/^\d+$/.test(p)) cls = 'text-orange-300'
        else if (/^[A-Z]\w+$/.test(p)) cls = 'text-cyan-300'
        return (
          <span key={i} className={cls}>
            {p}
          </span>
        )
      })}
      {rest && <span className="italic text-slate-500">{rest}</span>}
    </>
  )
}

export default function Terminal() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-100px' })
  const [tab, setTab] = useState(0)
  const [chars, setChars] = useState(0)
  const [outLines, setOutLines] = useState(0)
  const snippet = SNIPPETS[tab]

  const switchTab = (i: number) => {
    setTab(i)
    setChars(0)
    setOutLines(0)
  }

  useEffect(() => {
    if (!inView) return
    if (chars < snippet.code.length) {
      const t = setTimeout(() => setChars((c) => Math.min(c + 3, snippet.code.length)), 16)
      return () => clearTimeout(t)
    }
    if (outLines < snippet.output.length) {
      const t = setTimeout(() => setOutLines((o) => o + 1), 380)
      return () => clearTimeout(t)
    }
  }, [inView, chars, outLines, snippet])

  const lines = useMemo(() => snippet.code.slice(0, chars).split('\n'), [snippet, chars])
  const typing = chars < snippet.code.length

  return (
    <Section
      id="code"
      eyebrow="05 · live terminal"
      title={
        <>
          Code I <span className="text-gradient">ship daily</span>
        </>
      }
      subtitle="Illustrative snippets of the patterns I build: dependency-gated DAGs, wheel-based Databricks execution, data quality gates and table optimization."
    >
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40, rotateX: 8 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b1120] shadow-2xl shadow-cyan-500/10"
        style={{ transformPerspective: 1200 }}
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4">
          <div className="flex gap-1.5 py-3">
            <span className="h-3 w-3 rounded-full bg-red-400/80" />
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          </div>
          <div className="ml-4 flex overflow-x-auto">
            {SNIPPETS.map((s, i) => (
              <button
                key={s.file}
                onClick={() => switchTab(i)}
                className={`relative whitespace-nowrap px-4 py-3 font-mono text-xs transition-colors ${i === tab ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {s.file}
                {i === tab && <motion.span layoutId="tab-underline" className="absolute inset-x-0 bottom-0 h-0.5 bg-neon-cyan" />}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-[1.4fr_1fr]">
          <pre className="min-h-[380px] overflow-x-auto p-5 font-mono text-[13px] leading-6">
            {lines.map((l, i) => (
              <div key={i} className="flex">
                <span className="mr-4 w-6 shrink-0 select-none text-right text-slate-600">{i + 1}</span>
                <code>
                  {highlight(l, snippet.lang)}
                  {typing && i === lines.length - 1 && <span className="caret inline-block w-2 bg-neon-cyan">&nbsp;</span>}
                </code>
              </div>
            ))}
          </pre>
          <div className="border-t border-white/10 bg-black/30 p-5 font-mono text-xs md:border-l md:border-t-0">
            <p className="mb-3 text-slate-500">$ run {snippet.file}</p>
            <AnimatePresence>
              {snippet.output.slice(0, outLines).map((o) => (
                <motion.p key={tab + o} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mb-2 whitespace-pre text-emerald-300">
                  {o}
                </motion.p>
              ))}
            </AnimatePresence>
            {!typing && outLines >= snippet.output.length && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-neon-cyan">
                ✓ completed <span className="caret">▌</span>
              </motion.p>
            )}
          </div>
        </div>
      </motion.div>
    </Section>
  )
}
