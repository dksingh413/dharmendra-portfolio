'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/* ------------------------------------------------------------------ */
/* Interactive pieces                                                 */
/* ------------------------------------------------------------------ */

/** A clay diya; `lit` adds the flame. Tapping it is how the visitor takes part. */
function DiyaButton({ lit, onLight, label, hint }: { lit: boolean; onLight: () => void; label: string; hint: string }) {
  return (
    <button type="button" className={lit ? 'jf-diya lit' : 'jf-diya'} onClick={onLight} aria-pressed={lit} aria-label={label}>
      <svg viewBox="0 0 120 110" aria-hidden="true">
        <circle cx="60" cy="40" r="44" className="jf-diya-halo" />
        <path className="jf-diya-flame" d="M60 10 C72 30 72 44 60 54 C48 44 48 30 60 10Z" />
        <path className="jf-diya-core" d="M60 30 C65 38 65 46 60 51 C55 46 55 38 60 30Z" />
        <path d="M14 62 Q60 112 106 62 Z" fill="#B4532A" />
        <ellipse cx="60" cy="62" rx="46" ry="9" fill="#D97706" />
        <ellipse cx="60" cy="62" rx="30" ry="5" fill="#7C2D12" />
        <path d="M30 76 Q60 92 90 76" stroke="#FDBA74" strokeWidth="3" fill="none" opacity=".6" />
      </svg>
      <span>{lit ? label : hint}</span>
    </button>
  )
}

/** Fireflies / diya sparks: they drift, run from the cursor or a finger, and join into
 *  golden constellations when they come close. Drawn on a canvas so hundreds stay smooth. */
function Sparks({ count = 70, link = 120, field = false }: { count?: number; link?: number; field?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const mouse = { x: -9999, y: -9999 }
    type P = { x: number; y: number; vx: number; vy: number; r: number; ph: number; life?: number }
    const pts: P[] = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, r: 1 + Math.random() * 2.2, ph: Math.random() * 6.28 }))
    // the wheat field: each stalk holds a firefly on its tip until something disturbs it
    type Blade = { x: number; h: number; ph: number; bend: number; seed: number; regrow: number }
    let blades: Blade[] = []
    const plant = () => {
      if (!field) return
      const n = Math.round(w / 9)
      blades = Array.from({ length: n }, (_, i) => ({ x: (i + Math.random() * 0.8) * (w / n), h: h * (0.09 + Math.random() * 0.11), ph: Math.random() * 6.28, bend: 0, seed: Math.random() < 0.45 ? 1 : 0, regrow: 0 }))
    }
    const release = (x: number, y: number, vx: number, vy: number) => {
      if (pts.length > count + 140) pts.shift()
      pts.push({ x, y, vx, vy, r: 1.2 + Math.random() * 1.8, ph: Math.random() * 6.28, life: 1 })
    }
    const size = () => {
      const b = cv.getBoundingClientRect()
      w = b.width
      h = b.height
      cv.width = w * dpr
      cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    // fewer sparks on small screens, so the sky does not turn into a web
    pts.length = Math.min(pts.length, Math.max(18, Math.round((w * h) / 16000)))
    for (const p of pts) {
      p.x *= w
      p.y *= h
    }
    plant()
    const move = (x: number, y: number) => {
      const b = cv.getBoundingClientRect()
      mouse.x = x - b.left
      mouse.y = y - b.top
    }
    const onMouse = (e: PointerEvent) => move(e.clientX, e.clientY)
    // a click or tap shakes the field loose: a burst of sparks
    const onDown = (e: PointerEvent) => {
      move(e.clientX, e.clientY)
      const b = cv.getBoundingClientRect()
      if (e.clientY < b.top || e.clientY > b.bottom) return
      for (let k = 0; k < 18; k++) {
        const a = Math.random() * 6.283
        const sp = 2 + Math.random() * 4
        release(mouse.x, mouse.y, Math.cos(a) * sp, Math.sin(a) * sp - 1.5)
      }
      for (const bl of blades) {
        if (Math.abs(bl.x - mouse.x) < 160 && bl.seed > 0.5) {
          release(bl.x + bl.bend, h - bl.h, (bl.x - mouse.x) * 0.03, -2 - Math.random() * 2)
          bl.seed = 0
          bl.regrow = 0
        }
      }
    }
    const onLeave = () => {
      mouse.x = mouse.y = -9999
    }
    let raf = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(cv)
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible) return
      ctx.clearRect(0, 0, w, h)
      // the field: stalks sway, lean away from the cursor, and let their fireflies go
      if (blades.length) {
        ctx.lineCap = 'round'
        for (const bl of blades) {
          const base = h
          const tipY = base - bl.h
          const near = Math.abs(bl.x - mouse.x) < 90 && mouse.y > tipY - 80
          const push = near ? (bl.x - mouse.x > 0 ? 1 : -1) * (90 - Math.abs(bl.x - mouse.x)) * 0.5 : 0
          bl.bend += (Math.sin(t / 1300 + bl.ph) * 6 + push - bl.bend) * 0.12
          if (near && bl.seed > 0.5) {
            release(bl.x + bl.bend, tipY, push * 0.06, -1.5 - Math.random() * 2.5)
            bl.seed = 0
            bl.regrow = 0
          }
          if (bl.seed < 1) {
            bl.regrow += 1
            if (bl.regrow > 420) bl.seed = Math.min(1, bl.seed + 0.02)
          }
          ctx.strokeStyle = 'rgba(120, 92, 40, .75)'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(bl.x, base)
          ctx.quadraticCurveTo(bl.x + bl.bend * 0.3, base - bl.h * 0.6, bl.x + bl.bend, tipY)
          ctx.stroke()
          ctx.fillStyle = 'rgba(214, 170, 82, .8)'
          ctx.beginPath()
          ctx.ellipse(bl.x + bl.bend, tipY, 2.6, 7, bl.bend * 0.02, 0, 6.283)
          ctx.fill()
          if (bl.seed > 0) {
            const g = bl.seed * (0.6 + Math.sin(t / 400 + bl.ph) * 0.4)
            ctx.fillStyle = `rgba(253, 230, 138, ${(0.28 * g).toFixed(3)})`
            ctx.beginPath()
            ctx.arc(bl.x + bl.bend, tipY - 9, 9, 0, 6.283)
            ctx.fill()
            ctx.fillStyle = `rgba(255, 248, 210, ${g.toFixed(3)})`
            ctx.beginPath()
            ctx.arc(bl.x + bl.bend, tipY - 9, 2.2, 0, 6.283)
            ctx.fill()
          }
        }
      }
      for (let k = pts.length - 1; k >= 0; k--) {
        const p = pts[k]
        if (p.life !== undefined) {
          p.life -= 0.0016
          if (p.life <= 0) pts.splice(k, 1)
        }
      }
      for (const p of pts) {
        // gentle drift
        p.vx += Math.sin(t / 1800 + p.ph) * 0.012
        p.vy += Math.cos(t / 2300 + p.ph) * 0.012 - 0.004
        // run from the cursor
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const d2 = dx * dx + dy * dy
        if (d2 < 140 * 140) {
          const d = Math.sqrt(d2) || 1
          const f = (140 - d) / 140
          p.vx += (dx / d) * f * 1.6
          p.vy += (dy / d) * f * 1.6
        }
        p.vx *= 0.94
        p.vy *= 0.94
        p.x += p.vx
        p.y += p.vy
        if (p.x < -20) p.x = w + 20
        if (p.x > w + 20) p.x = -20
        if (p.y < -20) p.y = h + 20
        if (p.y > h + 20) p.y = -20
      }
      ctx.lineWidth = 1
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i]
          const b = pts[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < link) {
            ctx.strokeStyle = `rgba(253, 224, 140, ${((1 - d / link) * 0.35).toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }
      for (const p of pts) {
        const glow = (0.55 + Math.sin(t / 500 + p.ph) * 0.45) * (p.life ?? 1)
        ctx.fillStyle = `rgba(253, 230, 138, ${(0.25 * glow).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 4, 0, 6.283)
        ctx.fill()
        ctx.fillStyle = `rgba(255, 246, 200, ${(0.6 + 0.4 * glow).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, 6.283)
        ctx.fill()
      }
    }
    raf = requestAnimationFrame(frame)
    window.addEventListener('pointermove', onMouse, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    const onResize = () => {
      size()
      plant()
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', onMouse)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [count, link, field])
  return <canvas ref={ref} className="jf-sparks" aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
/* Scene shell                                                        */
/* ------------------------------------------------------------------ */

type Line = { t: ReactNode; big?: boolean; gold?: boolean; at?: number }

/** A painted still for a scene; the camera move and particles sit on top of it. */
function Photo({ src }: { src: string }) {
  // phones get a portrait version of the same scene from /journey/m/
  const mobile = src.replace('/journey/', '/journey/m/')
  return (
    <picture>
      <source media="(max-width: 760px)" srcSet={mobile} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jf-photo" src={src} alt="" decoding="async" loading="lazy" />
    </picture>
  )
}

function Scene({ id, len = 2.3, title, lines, art, align = 'left', label, hi }: { id: string; len?: number; tag?: string; title?: ReactNode; lines: Line[]; art: ReactNode; align?: 'left' | 'center'; label: string; hi?: string }) {
  const step = 0.6 / Math.max(lines.length, 1)
  return (
    <section className={`jf-scene jf-${id}`} style={{ height: `${len * 100}vh` } as CSSProperties} aria-label={label}>
      <div className="jf-stage">
        <div className="jf-art" aria-hidden="true">
          {art}
        </div>
        <div className="jf-shade" aria-hidden="true" />
        <div className={`jf-copy jf-${align}`}>
          {title ? (
            <h2 className="jf-title" data-at="0.04">
              {title}
            </h2>
          ) : null}
          {lines.map((l, i) => (
            <p key={i} className={`jf-line${l.big ? ' big' : ''}${l.gold ? ' gold' : ''}`} data-at={(l.at ?? 0.1 + i * step).toFixed(3)}>
              {l.t}
            </p>
          ))}
          {hi ? (
            <p className="jf-hi" lang="hi" data-at="0.84">
              {hi}
            </p>
          ) : null}
        </div>
        <div className="jf-bridge" aria-hidden="true" />
        <div className="jf-bars" aria-hidden="true" />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* The film                                                           */
/* ------------------------------------------------------------------ */


export default function JourneyFilm() {
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const controls = useRef<{ toggle: () => void; burst: (x?: number, y?: number) => void } | null>(null)
  const warp = useRef<HTMLCanvasElement>(null)
  const [litStart, setLitStart] = useState(false)
  const [litEnd, setLitEnd] = useState(false)
  const startFilm = useRef<() => void>(() => {})

  const [auto, setAuto] = useState(false)
  const autoRef = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scenes = Array.from(el.querySelectorAll<HTMLElement>('.jf-scene'))
    const marks = scenes.map((s) => Array.from(s.querySelectorAll<HTMLElement>('[data-at]')))
    const timers: number[][] = scenes.map(() => [])
    let raf = 0

    // A scene plays its own timeline once it is on screen: lines, stamps and props
    // come in on a clock, so the story reads like a film even without scrolling.
    const start = (i: number) => {
      const s = scenes[i]
      if (s.classList.contains('play')) return
      s.classList.add('play')
      if (i > 0) burst()
      for (const m of marks[i]) {
        const at = Number(m.dataset.at)
        timers[i].push(window.setTimeout(() => m.classList.add('on'), reduce ? 0 : 400 + at * 5200))
      }
    }
    const reset = (i: number) => {
      const s = scenes[i]
      if (!s.classList.contains('play')) return
      s.classList.remove('play')
      timers[i].forEach((t) => window.clearTimeout(t))
      timers[i] = []
      for (const m of marks[i]) m.classList.remove('on')
    }

    // Warp: golden streaks rush out of the centre as the camera flies into the next memory.
    const wc = warp.current
    const wctx = wc?.getContext('2d') ?? null
    type W = { x: number; y: number; vx: number; vy: number; l: number }
    let streaks: W[] = []
    let wraf = 0
    const wframe = () => {
      if (!wc || !wctx) return
      wctx.clearRect(0, 0, wc.width, wc.height)
      streaks = streaks.filter((p) => p.l > 0)
      for (const p of streaks) {
        p.vx *= 1.06
        p.vy *= 1.06
        p.x += p.vx
        p.y += p.vy
        p.l -= 0.022
        wctx.strokeStyle = `rgba(253, 224, 140, ${Math.max(0, p.l).toFixed(3)})`
        wctx.lineWidth = 2
        wctx.beginPath()
        wctx.moveTo(p.x, p.y)
        wctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3)
        wctx.stroke()
      }
      wraf = streaks.length ? requestAnimationFrame(wframe) : 0
    }
    const burst = (cx?: number, cy?: number) => {
      if (reduce || !wc || !wctx) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      wc.width = window.innerWidth * dpr
      wc.height = window.innerHeight * dpr
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const x0 = cx ?? window.innerWidth / 2
      const y0 = cy ?? window.innerHeight / 2
      for (let k = 0; k < 120; k++) {
        const a = Math.random() * 6.283
        const sp = 1 + Math.random() * 3
        streaks.push({ x: x0 + Math.cos(a) * 20, y: y0 + Math.sin(a) * 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 0.7 + Math.random() * 0.3 })
      }
      if (!wraf) wraf = requestAnimationFrame(wframe)
    }

    // Lantern light: in the night scenes the cursor is the lamp.
    const onLamp = (e: PointerEvent) => {
      el.style.setProperty('--mx', `${e.clientX}px`)
      el.style.setProperty('--my', `${e.clientY}px`)
    }

    const update = () => {
      raf = 0
      const vh = window.innerHeight
      scenes.forEach((s, i) => {
        const r = s.getBoundingClientRect()
        if (r.top > vh * 1.5) return reset(i)
        if (r.bottom < -vh) return
        const p = Math.min(1, Math.max(0, -r.top / Math.max(r.height - vh, 1)))
        s.style.setProperty('--p', p.toFixed(4))
        if (r.top <= vh * 0.02) start(i)
        // someone scrolling fast still sees everything already passed
        for (const m of marks[i]) if (p >= Number(m.dataset.at) + 0.12) m.classList.add('on')
      })
      const box = el.getBoundingClientRect()
      const done = Math.min(1, Math.max(0, -box.top / Math.max(box.height - vh, 1)))
      bar.current?.style.setProperty('transform', `scaleX(${done.toFixed(4)})`)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    // The camera: after the opening titles, the page rolls on by itself.
    let last = 0
    let roll = 0
    let pos = -1
    const tick = (t: number) => {
      roll = requestAnimationFrame(tick)
      if (!autoRef.current) {
        last = 0
        pos = -1
        return
      }
      if (pos < 0) pos = window.scrollY
      if (last) {
        const dt = Math.min(250, t - last)
        // instant positioning: the site's smooth scrolling would restart on every frame
        pos += window.innerHeight * 0.2 * (dt / 1000)
        window.scrollTo({ top: pos, behavior: 'instant' })
        const box = el.getBoundingClientRect()
        if (box.bottom <= window.innerHeight + 2) setPlaying(false)
      }
      last = t
    }
    const setPlaying = (v: boolean) => {
      autoRef.current = v
      setAuto(v)
    }
    const stopByUser = () => {
      if (autoRef.current) setPlaying(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) stopByUser()
    }
    const kickoff = reduce ? 0 : window.setTimeout(() => {
      if (window.scrollY < window.innerHeight * 0.5) setPlaying(true)
    }, 10000)
    controls.current = { toggle: () => setPlaying(!autoRef.current), burst }
    startFilm.current = () => setPlaying(true)

    update()
    roll = requestAnimationFrame(tick)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('wheel', stopByUser, { passive: true })
    window.addEventListener('touchstart', stopByUser, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointermove', onLamp, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('wheel', stopByUser)
      window.removeEventListener('touchstart', stopByUser)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', onLamp)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(wraf)
      cancelAnimationFrame(roll)
      window.clearTimeout(kickoff)
      timers.flat().forEach((t) => window.clearTimeout(t))
    }
  }, [])

  return (
    <div className="jfilm" ref={root}>
      <div className="jf-progress" aria-hidden="true">
        <div ref={bar} />
      </div>
      <div className="jf-grain" aria-hidden="true" />
      <canvas ref={warp} className="jf-warp" aria-hidden="true" />
      <button type="button" className={auto ? 'jf-play on' : 'jf-play'} onClick={() => controls.current?.toggle()} aria-label={auto ? 'Pause the film' : 'Play the film'}>
        <span aria-hidden="true">{auto ? '❚❚' : '▶'}</span>
        {auto ? 'Pause' : 'Play the film'}
      </button>

      {/* OPENING: plays on its own */}
      <section className="jf-scene jf-open" style={{ height: '200vh' }} aria-label="Opening">
        <div className="jf-stage">
          <div className="jf-art" aria-hidden="true">
            <Photo src="/journey/open.jpg" />
          </div>
          <div className="jf-beam" aria-hidden="true" />
          <Sparks count={60} field />
          <div className="jf-leader" aria-hidden="true">
            <div className="jf-leader-ring">
              <span>3</span>
              <span>2</span>
              <span>1</span>
            </div>
          </div>
          <div className="jf-copy jf-center jf-opencopy">
            <span className="jf-kicker jf-intro" style={{ animationDelay: '2.7s' }}>
              BASED ON A TRUE STORY
            </span>
            <h1 className="jf-h1">
              <span className="jf-intro" style={{ animationDelay: '3.3s' }}>A village boy.</span>
              <span className="jf-intro" style={{ animationDelay: '4s' }}>A grandmother.</span>
              <span className="gold jf-intro" style={{ animationDelay: '4.7s' }}>
                A dream.
              </span>
            </h1>
            <div className="jf-intro" style={{ animationDelay: '5.6s' }}>
              <DiyaButton
                lit={litStart}
                label="The film has begun"
                hint="Tap the diya to begin"
                onLight={() => {
                  setLitStart(true)
                  controls.current?.burst(window.innerWidth / 2, window.innerHeight * 0.72)
                  window.setTimeout(() => startFilm.current(), 700)
                }}
              />
            </div>
          </div>
          <div className="jf-bars" aria-hidden="true" />
        </div>
      </section>

      {/* SCENE 01 · DADI */}
      <Scene
        id="s1"
        hi="उनकी गोद ही मेरा पहला घर था।"
        label="Scene 1: Dadi"
        tag="SCENE 01 · BIHAR"
        title="Dadi."
        lines={[{ t: 'She raised me.' }, { t: 'She fed me before she ate.' }, { t: 'She prayed for me every night.' }, { t: 'She was my whole world.', big: true, gold: true }]}
        art={<Photo src="/journey/s1.jpg" />}
      />

      {/* FAMILY: Papa the farmer, Mummy at home */}
      <Scene
        id="parents"
        hi="पापा के हाथों में मिट्टी, माँ के हाथों में पूरा घर।"
        label="My family"
        title={
          <>
            Papa, a small farmer.
            <br />
            <span className="gold">Mummy, our whole home.</span>
          </>
        }
        lines={[{ t: 'Papa worked our small field, every season.' }, { t: 'Mummy kept the home running, and all of us together.' }, { t: 'Not much money. A lot of love.', gold: true, big: true }]}
        art={<Photo src="/journey/parents.jpg" />}
      />

      {/* SCENE 02 · VILLAGE SCHOOL */}
      <Scene
        id="s2"
        hi="किताबें आधी थीं, पर हौसला पूरा था।"
        label="Scene 2: the village school"
        tag="SCENE 02 · THE VILLAGE SCHOOL"
        title={
          <>
            Half the books.
            <br />
            <span className="gold">Twice the effort.</span>
          </>
        }
        lines={[{ t: 'A small village school.' }, { t: 'No full set of books. Old clothes.' }, { t: 'I watched others go to good schools.' }, { t: 'Papa taught me every evening.', gold: true }]}
        art={<Photo src="/journey/s2.jpg" />}
      />

      {/* THE CROWD · the promise to study */}
      <Scene
        id="promise"
        hi="भीड़ में खड़ा था, पर भीड़ जैसा नहीं बनना था।"
        label="I watched them all"
        title={
          <>
            I watched them all.
            <br />
            <span className="gold">And made a promise.</span>
          </>
        }
        lines={[
          { t: 'I looked at everyone around me and thought:' },
          { t: 'I have to stand apart from this crowd.' },
          { t: 'Whatever it takes. Every bit of hard work.' },
          { t: 'But first, I have to study.', gold: true, big: true },
        ]}
        art={<Photo src="/journey/promise.jpg" />}
      />

      {/* SCENE 03 · MOTIHARI */}
      <Scene
        id="s3"
        hi="एक साल गया, पर हिम्मत नहीं गई।"
        label="Scene 3: Motihari"
        tag="SCENE 03 · MOTIHARI"
        title={
          <>
            One missed exam.
            <br />
            <span className="gold">One lost year.</span>
          </>
        }
        lines={[{ t: 'Moved in with Bade Papa to study.' }, { t: 'Kidney stone. On exam day.' }, { t: 'Waited a whole year.' }, { t: '12th: passed.', gold: true, big: true }]}
        art={<Photo src="/journey/s3.jpg" />}
      />

      {/* SCENE 04 · BCA */}
      <Scene
        id="s4"
        hi="न लैपटॉप, न फ़ोन… बस एक ज़िद।"
        label="Scene 4: BCA"
        tag="SCENE 04 · BCA"
        title={
          <>
            No laptop. No phone.
            <br />
            <span className="gold">Still, BCA.</span>
          </>
        }
        lines={[{ t: 'Dreamed of an MCA in a big city.' }, { t: 'Home needed me. Mamu paid for BCA.' }, { t: 'Finished it in 2013, one year at a time.', gold: true }, { t: 'SSB merit list: not selected.' }]}
        art={<Photo src="/journey/s4.jpg" />}
      />

      {/* SCENE 05 · THE DAY DADI SAW ME CRY */}
      <Scene
        id="s5"
        hi="दादी ने आँसू पोंछे, और रास्ता दिखा दिया।"
        len={3.2}
        label="Scene 5: the day Dadi saw me cry"
        tag="SCENE 05 · THE DAY DADI SAW ME CRY"
        title={
          <>
            She saw me crying.
            <br />
            <span className="gold">She sent me to Delhi.</span>
          </>
        }
        lines={[{ t: 'No job. No money. A friend called from Delhi.', at: 0.18 }, { t: 'Dadi made it happen.', gold: true, big: true, at: 0.55 }]}
        art={<Photo src="/journey/s5.jpg" />}
      />

      {/* DELHI: teaching children to pay the rent and the course */}
      <Scene
        id="tutor"
        hi="दूसरों को पढ़ाया, तो ख़ुद आगे बढ़ा।"
        label="Teaching to learn"
        title={
          <>
            I taught children
            <br />
            <span className="gold">so I could keep learning.</span>
          </>
        }
        lines={[{ t: 'In Delhi I taught kids at an institute.' }, { t: 'That paid my rent, and the fees for my own training.' }, { t: 'Every class I gave made me stronger.', gold: true, big: true, at: 0.62 }]}
        art={<Photo src="/journey/tutor.jpg" />}
      />

      {/* SCENE 06 · DELHI */}
      <Scene
        id="s6"
        hi="हर &quot;ना&quot; के पीछे एक &quot;हाँ&quot; मेरा इंतज़ार कर रही थी।"
        len={3}
        label="Scene 6: Delhi, alone"
        tag="SCENE 06 · DELHI, ALONE"
        title={
          <>
            A big city.
            <br />
            <span className="gold">No one I knew.</span>
          </>
        }
        lines={[{ t: 'Three months on almost nothing.' }, { t: 'A six-month course. A job in three.' }, { t: 'Feb 2016 · AMICI Global Solutions: HIRED.', gold: true, at: 0.72 }]}
        art={<Photo src="/journey/s6.jpg" />}
      />

      {/* SCENE 07 · LIFE BEGINS */}
      <Scene
        id="s7"
        hi="एक-एक ईंट जोड़कर अपनी राह बनाई।"
        label="Scene 7: life begins"
        tag="2016 – 2019 · SCENE 07 · LIFE BEGINS"
        title={
          <>
            From websites
            <br />
            <span className="gold">to applications.</span>
          </>
        }
        lines={[{ t: 'AMICI · 8OM · Primo Group' }, { t: 'PHP, then Angular, then real products.' }]}
        art={<Photo src="/journey/s7.jpg" />}
      />

      {/* SCENE 08 · THE LEAD */}
      <Scene
        id="s8"
        hi="जो कभी अकेला चला था, आज पूरी टीम के साथ है।"
        label="Scene 8: the lead"
        tag="M & J EDTECH · UI TEAM LEAD · SCENE 08"
        title={
          <>
            Joined as a developer.
            <br />
            <span className="gold">Left leading 12+.</span>
          </>
        }
        lines={[{ t: '12+ people, one team.' }]}
        art={<Photo src="/journey/s8.jpg" />}
      />

      {/* SCENE 09 · TODAY */}
      <Scene
        id="s9"
        hi="जिसके पास कभी लैपटॉप नहीं था, आज वो AI बनाता है।"
        label="Scene 9: today"
        tag="NOIDA · TODAY · SCENE 09"
        title={
          <>
            The boy without a laptop
            <br />
            <span className="gold">now ships AI.</span>
          </>
        }
        lines={[{ t: 'Senior Software Engineer, University Living.' }, { t: '5 live platforms. An AI chatbot. 2 awards.' }, { t: 'And the MCA I dreamed of: done, 2022.', gold: true }]}
        art={<Photo src="/journey/s9.jpg" />}
      />

      {/* HER CLASSROOM */}
      <Scene
        id="classroom"
        hi="वो बच्चों को पढ़ाती है, और मैं बस उसे देखता रह जाता हूँ।"
        label="Her classroom"
        title={
          <>
            My best friend
            <br />
            <span className="gold">became my wife.</span>
          </>
        }
        lines={[{ t: 'She is a teacher.' }, { t: 'I love watching her teach children.', gold: true, big: true }]}
        art={<Photo src="/journey/classroom.jpg" />}
      />

      {/* THE TREE DADI PLANTED */}
      <Scene
        id="dadi-tree"
        len={3}
        label="The tree Dadi planted"
        hi="पेड़ दादी ने लगाया था… फल आया, तो वो नहीं थीं।"
        title={
          <>
            &ldquo;I have planted a tree,&rdquo; Dadi would say.
            <br />
            <span className="gold">&ldquo;When will it bear fruit?&rdquo;</span>
          </>
        }
        lines={[
          { t: 'I never understood what she meant.' },
          { t: 'Today my wife is my everything, and our 12-month-old daughter is a new journey.' },
          { t: 'Now I know. She wanted to see her dream bloom once more, in my children.' },
          { t: 'The fruit came. She was not here to see it.', gold: true, big: true, at: 0.7 },
        ]}
        art={<Photo src="/journey/tree.jpg" />}
      />

      {/* SCENE 10 · HOME */}
      <Scene
        id="s10"
        hi="घर बन गया… बस एक कुर्सी हमेशा ख़ाली रह गई।"
        len={3}
        label="Scene 10: home"
        tag="SCENE 10 · HOME"
        title={
          <>
            The first thing I fixed
            <br />
            <span className="gold">was home.</span>
          </>
        }
        lines={[{ t: 'A good home for Mummy and Papa.' }, { t: 'All of us, under one roof.' }, { t: 'And one chair we keep for Dadi.', gold: true, big: true, at: 0.66 }]}
        art={<Photo src="/journey/s10.jpg" />}
      />

      {/* IN LOVING MEMORY */}
      <section className="jf-scene jf-memory" style={{ height: '220vh' }} aria-label="In loving memory">
        <div className="jf-stage">
          <div className="jf-art" aria-hidden="true">
            <Photo src="/journey/memory.jpg" />
          </div>
          <Sparks count={90} link={140} />
          <div className="jf-copy jf-center">
            <span className="jf-kicker" data-at="0.05">
              IN LOVING MEMORY
            </span>
            <h2 className="jf-forDadi" data-at="0.18">
              For Dadi.
            </h2>
            <p className="jf-line big gold" data-at="0.34">
              My first teacher. My first prayer. My whole world.
            </p>
            <div data-at="0.5">
              <DiyaButton
                lit={litEnd}
                label="A diya for Dadi"
                hint="Light a diya for Dadi"
                onLight={() => {
                  setLitEnd(true)
                  controls.current?.burst(window.innerWidth / 2, window.innerHeight * 0.8)
                }}
              />
            </div>
          </div>
          <div className="jf-bars" aria-hidden="true" />
        </div>
      </section>

      {/* CREDITS */}
      <section className="jf-credits" aria-label="Credits">
        <div className="jf-roll">
          <figure className="jf-quote">
            <blockquote>
              <p lang="hi">दादी की दुआ, पापा का पसीना, माँ का प्यार।</p>
              <p lang="hi" className="gold">यही मेरी असली डिग्री है।</p>
              <p className="en">Dadi&apos;s prayers, Papa&apos;s sweat, Mummy&apos;s love. That is my real degree.</p>
            </blockquote>
          </figure>
          <div className="jf-msg">
            <p>If you are reading this from a small village, with old books and big dreams:</p>
            <p>
              <b>start where you are. Keep studying. Don&apos;t stop.</b>
            </p>
            <p>Your story is not over yet. Mine wasn&apos;t either.</p>
          </div>
          <span className="jf-rule" aria-hidden="true" />
          <div className="cr">
            <span>Starring</span>
            <b>Dharmendra Kumar Singh (Rohit)</b>
          </div>
          <div className="cr">
            <span>In loving memory</span>
            <b>Dadi</b>
          </div>
          <div className="cr">
            <span>Family</span>
            <b>Mummy · Papa · my sisters · Bade Papa · Mamu · my wife · my daughter</b>
          </div>
          <div className="cr">
            <span>Filmed in</span>
            <b>Bihar · Motihari · Delhi · Faridabad · Noida</b>
          </div>
          <div className="cr">
            <span>Soundtrack</span>
            <b>HTML → PHP → Angular → React → Next.js → AI</b>
          </div>
          <span className="jf-kicker" style={{ marginTop: 40 }}>
            NEXT CHAPTER · NOT WRITTEN YET
          </span>
          <h2 className="jf-next">
            The next chapter is <span className="violet">your product.</span>
          </h2>
          <div className="jf-ctas">
            <Link prefetch={false} href="/#contact" className="jf-btn primary">
              Let&apos;s write it together →
            </Link>
            <Link href="/experience" className="jf-btn">
              See my experience
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
