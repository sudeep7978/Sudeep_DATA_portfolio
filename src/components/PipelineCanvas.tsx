import { useEffect, useRef } from 'react'

type Pt = { x: number; y: number }
type Curve = [Pt, Pt, Pt, Pt]

interface Particle {
  stream: number
  phase: 'in' | 'out' | 'reject'
  t: number
  speed: number
  bad: boolean
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
}

const SOURCES = ['kafka', 's3', 'cdc', 'rest api', 'rdbms', 'events', 'files']
const SINKS = ['bi', 'ml', 'snowflake', 'redshift', 'apps']

const CYAN = [34, 211, 238]
const VIOLET = [167, 139, 250]
const VOLT = [212, 255, 58]
const RED = [248, 113, 113]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(lerp(v, b[i], t)))

function bezier([p0, p1, p2, p3]: Curve, t: number): Pt {
  const u = 1 - t
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  }
}

/**
 * Hero background: data streams flow from sources into a lakehouse hub, pass a
 * data-quality gate (bad records are rejected), and fan out to consumers.
 */
export default function PipelineCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let mobile = false
    let hub: Pt = { x: 0, y: 0 }
    let inCurves: Curve[] = []
    let outCurves: Curve[] = []
    let particles: Particle[] = []
    let maxParticles = 320
    let raf = 0
    let running = true
    let time = 0
    let gateFlash = 0
    let passFlash = 0
    let nextBurst = 180
    const mouse = { x: 0.5, y: 0.5 }
    const par = { x: 0, y: 0 }

    const build = () => {
      const cx = mobile ? w * 0.78 : w * 0.72
      const cy = mobile ? h * 0.13 : h * 0.5
      hub = { x: cx + par.x, y: cy + par.y }
      const spreadIn = mobile ? h * 0.4 : h * 0.9
      inCurves = SOURCES.map((_, i) => {
        const y = (mobile ? h * 0.02 : h * 0.05) + (spreadIn * i) / (SOURCES.length - 1)
        const start = { x: -30, y }
        return [start, { x: hub.x * 0.45, y }, { x: hub.x * 0.7, y: lerp(y, hub.y, 0.85) }, hub]
      })
      outCurves = SINKS.map((_, i) => {
        const y = (mobile ? h * 0.12 : h * 0.15) + ((mobile ? h * 0.3 : h * 0.7) * i) / (SINKS.length - 1)
        const end = { x: w + 30, y }
        return [hub, { x: lerp(hub.x, w, 0.35), y: lerp(hub.y, y, 0.2) }, { x: lerp(hub.x, w, 0.65), y }, end]
      })
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      mobile = w < 768
      maxParticles = mobile ? 140 : 320
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
      particles = []
    }

    const spawn = (stream = Math.floor(Math.random() * inCurves.length)) => {
      if (particles.length >= maxParticles) return
      particles.push({
        stream,
        phase: 'in',
        t: 0,
        speed: 0.0025 + Math.random() * 0.0035,
        bad: Math.random() < 0.07,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 1,
        size: 1.2 + Math.random() * 1.6,
      })
    }

    // Visual fade so text on the left stays readable
    const fadeLeft = (x: number) => (mobile ? 0.4 : 0.25 + 0.75 * Math.min(1, Math.max(0, x / (w * 0.6))))

    const drawCurve = (c: Curve, color: number[], alpha: number) => {
      ctx.strokeStyle = `rgba(${color.join(',')},${alpha})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(c[0].x, c[0].y)
      ctx.bezierCurveTo(c[1].x, c[1].y, c[2].x, c[2].y, c[3].x, c[3].y)
      ctx.stroke()
    }

    const drawHub = () => {
      const r = mobile ? 26 : 52
      ctx.save()
      ctx.translate(hub.x, hub.y)

      // glow
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3)
      g.addColorStop(0, `rgba(167,139,250,${0.22 + passFlash * 0.2})`)
      g.addColorStop(1, 'rgba(167,139,250,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, r * 3, 0, Math.PI * 2)
      ctx.fill()

      // orbital rings (spark executors)
      const rings = [
        { rx: r * 1.9, ry: r * 0.55, rot: time * 0.004, color: CYAN },
        { rx: r * 1.6, ry: r * 0.5, rot: -time * 0.006 + 1, color: VIOLET },
        { rx: r * 2.2, ry: r * 0.4, rot: time * 0.003 + 2, color: VOLT },
      ]
      rings.forEach((ring, i) => {
        ctx.save()
        ctx.rotate(ring.rot)
        ctx.strokeStyle = `rgba(${ring.color.join(',')},0.35)`
        ctx.setLineDash([4, 8])
        ctx.lineDashOffset = -time * 0.5
        ctx.beginPath()
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
        // executor dot orbiting
        const a = time * (0.02 + i * 0.008)
        ctx.fillStyle = `rgb(${ring.color.join(',')})`
        ctx.shadowBlur = 12
        ctx.shadowColor = `rgb(${ring.color.join(',')})`
        ctx.beginPath()
        ctx.arc(Math.cos(a) * ring.rx, Math.sin(a) * ring.ry, 2.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.restore()
      })

      // DQ gate ring
      const gate = mix([52, 211, 153], RED, gateFlash)
      ctx.strokeStyle = `rgba(${gate.join(',')},${0.45 + gateFlash * 0.5})`
      ctx.lineWidth = 2
      for (let k = 0; k < 6; k++) {
        const a0 = (k / 6) * Math.PI * 2 + time * 0.01
        ctx.beginPath()
        ctx.arc(0, 0, r * 0.95, a0, a0 + Math.PI / 4.5)
        ctx.stroke()
      }

      // hexagon core (lakehouse)
      const pulse = 1 + Math.sin(time * 0.05) * 0.05
      ctx.rotate(Math.PI / 6)
      ctx.beginPath()
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2
        const px = Math.cos(a) * r * 0.6 * pulse
        const py = Math.sin(a) * r * 0.6 * pulse
        if (k === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fillStyle = 'rgba(15,23,42,0.85)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(34,211,238,0.8)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.rotate(-Math.PI / 6)

      ctx.fillStyle = 'rgba(226,232,240,0.9)'
      ctx.font = `600 ${mobile ? 9 : 11}px "JetBrains Mono", monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Δ LAKE', 0, 0)
      ctx.restore()
    }

    const drawLabels = () => {
      ctx.font = '10px "JetBrains Mono", monospace'
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      ctx.fillStyle = 'rgba(148,163,184,0.35)'
      if (!mobile) inCurves.forEach((c, i) => ctx.fillText(SOURCES[i], 12, c[0].y - 10))
      if (mobile) return
      ctx.textAlign = 'right'
      ctx.fillStyle = 'rgba(212,255,58,0.45)'
      outCurves.forEach((c, i) => ctx.fillText(SINKS[i], w - 12, c[3].y - 10))
    }

    const frame = () => {
      time++
      // smooth mouse parallax on the hub
      par.x = lerp(par.x, (mouse.x - 0.5) * 40, 0.05)
      par.y = lerp(par.y, (mouse.y - 0.5) * 30, 0.05)
      build()

      // fade previous frame -> motion trails
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'

      inCurves.forEach((c) => drawCurve(c, CYAN, 0.05))
      outCurves.forEach((c) => drawCurve(c, VOLT, 0.05))

      // steady trickle + periodic batch bursts
      if (Math.random() < (mobile ? 0.25 : 0.55)) spawn()
      if (--nextBurst <= 0) {
        const s = Math.floor(Math.random() * inCurves.length)
        for (let k = 0; k < 28; k++) spawn(s)
        nextBurst = 200 + Math.random() * 240
      }

      ctx.globalCompositeOperation = 'lighter'
      particles = particles.filter((p) => {
        if (p.phase === 'reject') {
          p.vy += 0.08
          p.x += p.vx
          p.y += p.vy
          p.life -= 0.015
          if (p.life <= 0 || p.y > h + 10) return false
          ctx.fillStyle = `rgba(${RED.join(',')},${p.life})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size + 0.5, 0, Math.PI * 2)
          ctx.fill()
          return true
        }

        p.t += p.speed * (p.phase === 'out' ? 1.3 : 1)
        if (p.t >= 1) {
          if (p.phase === 'in') {
            if (p.bad) {
              p.phase = 'reject'
              p.x = hub.x
              p.y = hub.y
              p.vx = (Math.random() - 0.5) * 3
              p.vy = -1.5 - Math.random() * 1.5
              gateFlash = 1
              return true
            }
            passFlash = Math.min(1, passFlash + 0.08)
            p.phase = 'out'
            p.stream = Math.floor(Math.random() * outCurves.length)
            p.t = 0
          } else return false
        }

        const curve = p.phase === 'in' ? inCurves[p.stream] : outCurves[p.stream]
        if (!curve) return false
        const pos = bezier(curve, p.t)
        // tiny perpendicular wobble so streams feel alive
        const wob = Math.sin(time * 0.05 + p.t * 20 + p.stream) * 2
        p.x = pos.x
        p.y = pos.y + wob

        const color = p.phase === 'in' ? (p.bad ? mix(CYAN, RED, p.t) : mix(CYAN, VIOLET, p.t)) : mix(VIOLET, VOLT, Math.min(1, p.t * 1.4))
        const alpha = fadeLeft(p.x)
        ctx.fillStyle = `rgba(${color.join(',')},${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        return true
      })
      ctx.globalCompositeOperation = 'source-over'

      gateFlash *= 0.92
      passFlash *= 0.97
      drawHub()
      drawLabels()

      if (running && !reduced) raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth
      mouse.y = e.clientY / window.innerHeight
    }

    const io = new IntersectionObserver(([entry]) => {
      const visible = entry.isIntersecting
      if (visible && !running && !reduced) {
        running = true
        raf = requestAnimationFrame(frame)
      } else if (!visible) {
        running = false
        cancelAnimationFrame(raf)
      }
    })

    resize()
    if (reduced) {
      for (let k = 0; k < 200; k++) spawn()
      particles.forEach((p) => (p.t = Math.random()))
    }
    frame()
    io.observe(canvas)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    return () => {
      running = false
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />
}
