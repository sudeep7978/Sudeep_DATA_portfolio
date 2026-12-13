// Single source of truth for all site content. Edit this file to update the site.

export interface Link {
  label: string
  href: string
}

export interface PipelineStage {
  id: string
  name: string
  short: string
  tools: string[]
  detail: string
  impact: string
}

export interface Capability {
  title: string
  icon: 'ingest' | 'transform' | 'orchestrate' | 'model' | 'quality' | 'cost'
  text: string
}

export interface SkillGroup {
  title: string
  skills: string[]
}

export interface Stat {
  value: number
  prefix?: string
  suffix: string
  label: string
}

export interface Role {
  company: string
  client: string
  clientLogo?: { src: string; ratio: number }
  role: string
  period: string
  location: string
  context: string
  highlights: { metric: string; label: string }[]
  bullets: string[]
  stack: string[]
}

export type TaskKind = 'operator' | 'sensor' | 'dq' | 'publish'

export interface Dag {
  name: string
  schedule: string
  tasks: { id: string; label: string; kind: TaskKind }[]
}

export interface CompanyShowcase {
  id: string
  name: string
  via?: string
  role: string
  period: string
  /** Brand accent used across this company's showcase */
  accent: string
  /** Transparent logo in /public (rendered as a tintable mask). Falls back to a text wordmark. */
  logo?: { src: string; ratio: number }
  headline: string
  pillars: { title: string; metric: string; text: string }[]
  orchestration: {
    title: string
    text: string
    dags: Dag[]
    /** "dag.task" -> "dag.task" cross-DAG dependencies */
    crossDeps: { from: string; to: string }[]
  }
  migration?: {
    title: string
    text: string
    from: string
    to: string
    levers: string[]
    envs: string[]
    costAfterPct: number
  }
  openSource?: {
    name: string
    href: string
    summary: string
    bullets: string[]
    rules: string[]
  }
}

export interface Credential {
  title: string
  issuer: string
  period?: string
  kind: 'cert' | 'edu'
}

export const profile = {
  name: 'Sudeepta Pal',
  title: 'Data Platform Engineer',
  roles: ['Data Platform Engineer', 'Orchestration Framework Owner', 'Spark & Databricks Specialist', 'Open-Source Contributor'],
  current: { company: 'NIKE', title: 'Orchestration Framework Owner', logo: { src: '/brand/nike.png', ratio: 729 / 379 } },
  location: 'Bengaluru, India',
  email: 'rasudeeptapal@gmail.com',
  resume: '/resume.pdf',
  badge: 'Databricks Certified Data Engineer Professional',
  tagline:
    "I own NIKE's data orchestration framework end to end — the operators, dependency sensors and execution standards every pipeline on the enterprise data platform runs on.",
  links: {
    github: 'https://github.com/sudeep7978',
    linkedin: 'https://www.linkedin.com/in/sudeepta-pal-98b393217',
  },

  stats: [
    { value: 3, suffix: '+', label: 'Years in data engineering' },
    { value: 50, prefix: '~', suffix: '%', label: 'Databricks compute spend cut' },
    { value: 4, suffix: '', label: 'Environments migrated, zero disruption' },
    { value: 1, suffix: '', label: 'Open-source DQ framework contributed to' },
  ] satisfies Stat[],

  pipeline: [
    {
      id: 'sources',
      name: 'Sources',
      short: 'Kafka · S3 · RDBMS · APIs',
      tools: ['Apache Kafka', 'AWS S3', 'RDBMS', 'REST APIs'],
      detail: 'Streaming events and batch extracts land from operational systems across a global retail estate.',
      impact: 'Designed ingestion patterns with Change Data Capture to keep downstream tables in sync.',
    },
    {
      id: 'ingest',
      name: 'Ingest',
      short: 'Spark · CDC · Glue',
      tools: ['Apache Spark', 'PySpark', 'AWS Glue', 'EMR', 'CDC'],
      detail: 'Raw data is captured into the Bronze layer with schema handling and partitioned writes.',
      impact: 'Partition sizing and small-file compaction keep ingestion fast and storage healthy.',
    },
    {
      id: 'lakehouse',
      name: 'Lakehouse',
      short: 'Delta · Medallion · Unity Catalog',
      tools: ['Databricks', 'Delta Lake', 'Unity Catalog', 'Medallion'],
      detail: 'Bronze → Silver → Gold on Delta Lake, governed with Unity Catalog.',
      impact: 'Established table- and column-level metadata standards for all published data.',
    },
    {
      id: 'transform',
      name: 'Transform',
      short: 'PySpark · SQL · Tuning',
      tools: ['PySpark', 'Spark SQL', 'Kimball', 'SCD'],
      detail: 'Business-facing inventory and planning datasets modeled dimensionally (Kimball, SCD).',
      impact: 'Owned performance end to end through shuffle tuning, partitioning and compaction.',
    },
    {
      id: 'quality',
      name: 'Quality',
      short: 'Spark Expectations · Alerts',
      tools: ['Spark Expectations', 'Observability', 'Alerting'],
      detail: 'Every dataset is validated against rules before it is published to consumers.',
      impact: 'Built the observability layer — reporting and alerting — in NIKE’s open-source DQ framework.',
    },
    {
      id: 'serve',
      name: 'Serve',
      short: 'Snowflake · Redshift · BI',
      tools: ['Snowflake', 'Amazon Redshift', 'BI', 'ML'],
      detail: 'Trusted Gold data served to analytics, planning and ML consumers.',
      impact: 'Zero disruption to downstream consumers during a live, platform-wide migration.',
    },
  ] satisfies PipelineStage[],

  orchestration: {
    title: 'Orchestrated by Apache Airflow',
    points: ['Custom operators', 'Cross-DAG dependency sensors', 'Databricks Submit Run', 'Python wheel execution'],
  },

  capabilities: [
    {
      title: 'Ingestion & Streaming',
      icon: 'ingest',
      text: 'Move data reliably from Kafka, S3 and databases into the lakehouse — batch or real time, with CDC.',
    },
    {
      title: 'ETL / ELT at Scale',
      icon: 'transform',
      text: 'Spark and PySpark transformations tuned for shuffle, partitioning and small-file compaction.',
    },
    {
      title: 'Orchestration',
      icon: 'orchestrate',
      text: 'Airflow frameworks, custom operators and sensors that gate pipelines on upstream readiness.',
    },
    {
      title: 'Data Modeling',
      icon: 'model',
      text: 'Kimball dimensional models, SCDs and Medallion architecture on Delta Lake.',
    },
    {
      title: 'Quality & Observability',
      icon: 'quality',
      text: 'Rule-based validation, reporting and alerting so bad data never reaches consumers.',
    },
    {
      title: 'Cost & Performance',
      icon: 'cost',
      text: 'Right-sized clusters, Graviton instances and governed baselines — ~50% compute saved.',
    },
  ] satisfies Capability[],

  skills: [
    { title: 'Languages', skills: ['Python', 'PySpark', 'SQL', 'Java', 'Shell'] },
    {
      title: 'Big Data & Platforms',
      skills: ['Databricks', 'Unity Catalog', 'Delta Lake', 'Workflows', 'Apache Spark', 'Apache Kafka', 'Hive', 'Hadoop'],
    },
    {
      title: 'Orchestration',
      skills: ['Apache Airflow', 'Custom Operators', 'Sensors', 'Plugins', 'DAG Frameworks', 'Cross-DAG Dependencies'],
    },
    {
      title: 'Cloud & DevOps',
      skills: ['AWS S3', 'EC2', 'Graviton', 'EMR', 'Glue', 'Lambda', 'IAM', 'Jenkins', 'Docker', 'Kubernetes', 'Git', 'CI/CD'],
    },
    {
      title: 'Data Engineering',
      skills: ['ETL/ELT', 'Kimball', 'SCD', 'Medallion', 'CDC', 'Partitioning', 'Compaction', 'Perf Tuning', 'Snowflake', 'Redshift'],
    },
    {
      title: 'Quality & Governance',
      skills: ['Spark Expectations', 'Data Observability', 'Alerting', 'Metadata Standards'],
    },
  ] satisfies SkillGroup[],

  experience: [
    {
      company: 'GSPANN Technologies',
      client: 'NIKE',
      clientLogo: { src: '/brand/nike.png', ratio: 729 / 379 },
      role: 'Data Platform Engineer',
      period: 'Oct 2023 — Present',
      location: 'Bengaluru, India',
      context: "Enterprise-scale Databricks, Spark and Airflow platform serving NIKE's global data engineering organization.",
      highlights: [
        { metric: '~50%', label: 'monthly Databricks compute cut' },
        { metric: '0', label: 'downstream disruptions' },
        { metric: '4', label: 'envs: Dev → QA → Stage → Prod' },
      ],
      bullets: [
        "Orchestration framework owner — end-to-end ownership of the execution layer of NIKE's Databricks platform: operators, dependency sensors and execution standards every team builds on.",
        'Designed the cross-DAG dependency framework that resolves upstream readiness and gates downstream execution, eliminating manual coordination between teams.',
        'Author the custom Airflow operators used as the platform-wide execution interface, abstracting cluster config and job submission.',
        'Led the migration from Spark Submit Operator to Databricks Submit Run Operator (Python wheels), upgraded the runtime and adopted AWS Graviton — cutting compute spend by ~50% while preserving SLAs.',
        'Rolled out in phases through Dev, QA, Stage and Production with validation gates — zero disruption on a live platform.',
        'Standardized cluster configuration into a governed baseline for instance types, autoscaling and runtimes.',
        'Built inventory and planning pipelines on Databricks and Spark, owning partition sizing, compaction and shuffle tuning.',
      ],
      stack: ['Airflow', 'Databricks', 'PySpark', 'Delta Lake', 'AWS', 'Graviton', 'Jenkins', 'CI/CD'],
    },
  ] satisfies Role[],

  // Newest first. Add your next company here — the Impact section renders a tab per company.
  companies: [
    {
      id: 'nike',
      name: 'NIKE',
      via: 'GSPANN Technologies',
      role: 'Data Platform Engineer · Orchestration Framework Owner',
      period: 'Oct 2023 — Present',
      accent: '#d4ff3a',
      logo: { src: '/brand/nike.png', ratio: 729 / 379 },
      headline:
        "End-to-end owner of the orchestration framework behind one of the largest retail data estates in the world — and an open-source contributor to NIKE's data quality framework.",
      pillars: [
        {
          title: 'Orchestration Framework',
          metric: 'E2E owner',
          text: 'Operators, cross-DAG sensors and execution standards every data team at NIKE builds on.',
        },
        {
          title: 'Platform Cost',
          metric: '~50% ↓',
          text: 'Led the platform-wide Databricks migration across Dev, QA, Stage and Prod — zero disruption.',
        },
        {
          title: 'Open-Source Data Quality',
          metric: 'Spark Expectations',
          text: "Designed the observability layer — reporting & alerting — of NIKE's open-source DQ framework.",
        },
      ],
      orchestration: {
        title: 'Orchestration framework — end-to-end ownership',
        text: 'A live simulation of how my framework coordinates teams: sensors gate on upstream readiness, custom operators submit wheel-based Databricks runs, and data quality runs before anything is published.',
        dags: [
          {
            name: 'orders_ingest',
            schedule: '@hourly',
            tasks: [
              { id: 'extract', label: 'extract_kafka', kind: 'operator' },
              { id: 'bronze', label: 'land_bronze', kind: 'operator' },
              { id: 'dq', label: 'dq_validate', kind: 'dq' },
              { id: 'publish', label: 'publish_silver', kind: 'publish' },
            ],
          },
          {
            name: 'inventory_daily',
            schedule: '@daily',
            tasks: [
              { id: 'wait', label: 'wait_orders', kind: 'sensor' },
              { id: 'build', label: 'build_inventory', kind: 'operator' },
              { id: 'dq', label: 'dq_expectations', kind: 'dq' },
              { id: 'publish', label: 'publish_gold', kind: 'publish' },
            ],
          },
          {
            name: 'planning_forecast',
            schedule: '@daily',
            tasks: [
              { id: 'wait', label: 'wait_inventory', kind: 'sensor' },
              { id: 'features', label: 'build_features', kind: 'operator' },
              { id: 'dq', label: 'dq_validate', kind: 'dq' },
              { id: 'serve', label: 'serve_snowflake', kind: 'publish' },
            ],
          },
        ],
        crossDeps: [
          { from: 'orders_ingest.publish', to: 'inventory_daily.wait' },
          { from: 'inventory_daily.publish', to: 'planning_forecast.wait' },
        ],
      },
      migration: {
        title: 'Platform-wide Databricks migration',
        text: 'Re-architected job submission and cluster provisioning, rolled out behind validation gates on a live production platform.',
        from: 'SparkSubmitOperator',
        to: 'DatabricksSubmitRunOperator',
        levers: ['Python wheel execution', 'Databricks runtime upgrade', 'AWS Graviton instances', 'Governed cluster baseline'],
        envs: ['Dev', 'QA', 'Stage', 'Prod'],
        costAfterPct: 50,
      },
      openSource: {
        name: 'Spark Expectations',
        href: 'https://github.com/Nike-Inc/spark-expectations',
        summary: "NIKE's open-source PySpark data quality framework.",
        bullets: [
          'Designed and delivered the observability layer — taking the framework beyond rule execution into full operational visibility.',
          'Built reporting and alerting that surfaces validation results and notifies data owners on rule failures, cutting detection time.',
          'Shipped multiple bug fixes to the core framework and drove internal adoption through demos, integration support and docs.',
        ],
        rules: ['row_dq', 'agg_dq', 'query_dq'],
      },
    },
  ] satisfies CompanyShowcase[],

  credentials: [
    { title: 'Databricks Certified Data Engineer Professional', issuer: 'Databricks', kind: 'cert' },
    { title: 'Agentic AI with LangChain and LangGraph', issuer: 'IBM', kind: 'cert' },
    { title: 'Advanced RAG with Vector Databases and Retrievers', issuer: 'IBM', kind: 'cert' },
    { title: 'Build AI Agents using MCP', issuer: 'IBM', kind: 'cert' },
    { title: 'Develop Generative AI Applications', issuer: 'IBM', kind: 'cert' },
    { title: 'Post Graduate Diploma in Data Engineering', issuer: 'IIIT Bangalore', period: '2023 — 2024', kind: 'edu' },
    {
      title: 'Advanced Certificate in Full Stack Development (Cloud Computing)',
      issuer: 'IIT Roorkee',
      period: '2022 — 2023',
      kind: 'edu',
    },
    { title: 'B.Tech, Mechanical Engineering', issuer: 'MAUKAT, Kolkata', period: '2016 — 2020', kind: 'edu' },
  ] satisfies Credential[],

  nav: [
    { label: 'Impact', href: '#impact' },
    { label: 'Pipeline', href: '#pipeline' },
    { label: 'Skills', href: '#skills' },
    { label: 'Code', href: '#code' },
    { label: 'Experience', href: '#experience' },
    { label: 'Contact', href: '#contact' },
  ] satisfies Link[],
}
