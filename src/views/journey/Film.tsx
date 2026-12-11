'use client'

import Link from 'next/link'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/* ------------------------------------------------------------------ */
/* Characters: one drawing style for every scene, so the boy visibly   */
/* grows up next to Dadi. Feet sit at (0, 0); height is in SVG units.  */
/* ------------------------------------------------------------------ */

const SKIN = '#C68642'
const SKIN_DARK = '#A86B34'
const HAIR = '#1F1A17'

type Age = 'small' | 'school' | 'teen' | 'young' | 'adult'
const AGE: Record<Age, { h: number; head: number; shirt: string; pants: string; shorts?: boolean }> = {
  small: { h: 112, head: 22, shirt: '#FDE68A', pants: '#92400E', shorts: true },
  school: { h: 140, head: 23, shirt: '#F8FAFC', pants: '#1E40AF', shorts: true },
  teen: { h: 182, head: 22, shirt: '#0F766E', pants: '#334155' },
  young: { h: 206, head: 22, shirt: '#E2E8F0', pants: '#1E293B' },
  adult: { h: 214, head: 22, shirt: '#111827', pants: '#1E293B' },
}

function Boy({ age, x, y, s = 1, flip, cls, children }: { age: Age; x: number; y: number; s?: number; flip?: boolean; cls?: string; children?: ReactNode }) {
  const a = AGE[age]
  const legH = a.h * (a.shorts ? 0.34 : 0.42)
  const bodyTop = a.h - a.head * 2 - 4
  const torso = bodyTop - legH
  const w = a.h * 0.2
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={cls}>
      <ellipse cx="0" cy="2" rx={w * 1.3} ry="6" fill="#000" opacity=".25" />
      {/* legs */}
      <rect x={-w * 0.55} y={-legH} width={w * 0.45} height={legH} rx="5" fill={a.shorts ? SKIN : a.pants} />
      <rect x={w * 0.1} y={-legH} width={w * 0.45} height={legH} rx="5" fill={a.shorts ? SKIN : a.pants} />
      {a.shorts ? <rect x={-w * 0.62} y={-legH - 4} width={w * 1.24} height={legH * 0.45} rx="6" fill={a.pants} /> : null}
      {/* body */}
      <rect x={-w * 0.62} y={-bodyTop} width={w * 1.24} height={torso + 4} rx={w * 0.4} fill={a.shirt} />
      {/* arms */}
      <rect className="jf-arm-l" x={-w * 0.86} y={-bodyTop + 6} width={w * 0.3} height={torso * 0.9} rx="6" fill={SKIN_DARK} />
      <rect className="jf-arm-r" x={w * 0.56} y={-bodyTop + 6} width={w * 0.3} height={torso * 0.9} rx="6" fill={SKIN_DARK} />
      {/* head */}
      <circle cx="0" cy={-bodyTop - a.head + 2} r={a.head} fill={SKIN} />
      <path d={`M${-a.head} ${-bodyTop - a.head} a${a.head} ${a.head} 0 0 1 ${a.head * 2} 0 q${-a.head * 0.3} ${-a.head * 0.35} ${-a.head} ${-a.head * 0.25} q${-a.head * 0.7} ${a.head * 0.05} ${-a.head} ${a.head * 0.25}z`} fill={HAIR} />
      <circle cx={-a.head * 0.36} cy={-bodyTop - a.head + 4} r="2.4" fill="#1F1A17" />
      <circle cx={a.head * 0.36} cy={-bodyTop - a.head + 4} r="2.4" fill="#1F1A17" />
      <path d={`M${-a.head * 0.3} ${-bodyTop - a.head * 0.5 + 4} q${a.head * 0.3} ${a.head * 0.22} ${a.head * 0.6} 0`} stroke="#7C2D12" strokeWidth="2" fill="none" strokeLinecap="round" />
      {children}
    </g>
  )
}

function Dadi({ x, y, s = 1, flip, cls, wave, children }: { x: number; y: number; s?: number; flip?: boolean; cls?: string; wave?: boolean; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={cls}>
      <ellipse cx="0" cy="2" rx="52" ry="7" fill="#000" opacity=".25" />
      {/* walking stick */}
      <line x1="46" y1="0" x2="36" y2="-120" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
      {/* saree */}
      <path d="M-40 0 L-30 -150 Q0 -170 30 -150 L42 0 Z" fill="#C2410C" />
      <path d="M-30 -150 Q0 -170 30 -150 L22 -60 Q-6 -40 -36 -20 Z" fill="#EA580C" opacity=".9" />
      <path d="M-40 0 L42 0 L40 -12 L-39 -12 Z" fill="#FBBF24" opacity=".9" />
      {/* arm */}
      <rect className={wave ? 'jf-wave' : undefined} x="24" y="-140" width="13" height="62" rx="6" fill={SKIN_DARK} />
      {/* head + pallu */}
      <circle cx="0" cy="-178" r="26" fill={SKIN} />
      <path d="M-30 -172 Q-32 -214 0 -214 Q32 -214 30 -172 Q26 -200 0 -200 Q-26 -200 -30 -172Z" fill="#F1F5F9" />
      <path d="M-34 -168 Q-36 -222 0 -224 Q36 -222 34 -168 L30 -150 Q32 -206 0 -208 Q-32 -206 -30 -150Z" fill="#EA580C" />
      <path d="M-9 -180 q4 3 8 0 M5 -180 q4 3 8 0" stroke="#3F2A1D" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M-7 -167 q7 6 14 0" stroke="#7C2D12" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="0" cy="-190" r="2.6" fill="#DC2626" />
      {children}
    </g>
  )
}

function Adult({ x, y, s = 1, shirt, pants, hair = HAIR, long, cls }: { x: number; y: number; s?: number; shirt: string; pants: string; hair?: string; long?: boolean; cls?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className={cls}>
      <ellipse cx="0" cy="2" rx="40" ry="6" fill="#000" opacity=".25" />
      {long ? (
        <path d="M-30 0 L-24 -128 Q0 -140 24 -128 L30 0Z" fill={shirt} />
      ) : (
        <>
          <rect x="-20" y="-86" width="17" height="86" rx="6" fill={pants} />
          <rect x="3" y="-86" width="17" height="86" rx="6" fill={pants} />
          <rect x="-26" y="-150" width="52" height="72" rx="18" fill={shirt} />
        </>
      )}
      <circle cx="0" cy="-170" r="22" fill={SKIN} />
      <path d={long ? 'M-24 -168 Q-26 -198 0 -198 Q26 -198 24 -168 L26 -128 Q22 -186 0 -186 Q-22 -186 -26 -128Z' : 'M-22 -172 a22 22 0 0 1 44 0 q-10 -10 -22 -8 q-12 0 -22 8z'} fill={hair} />
      <path d="M-8 -166 q8 6 16 0" stroke="#7C2D12" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Shared scenery                                                     */
/* ------------------------------------------------------------------ */

function Stars({ n = 40, h = 420 }: { n?: number; h?: number }) {
  return (
    <g className="jf-stars">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={(i * 397) % 1600} cy={(i * 173) % h} r={i % 5 === 0 ? 2.2 : 1.3} fill="#fff" style={{ animationDelay: `${(i % 9) * 0.35}s` }} />
      ))}
    </g>
  )
}

function Hut({ x, y, s = 1, lit = true }: { x: number; y: number; s?: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {lit ? <circle cx="-40" cy="-80" r="90" fill="#F59E0B" opacity=".14" className="jf-glow" /> : null}
      <rect x="-110" y="-140" width="220" height="140" fill="#5B3A1E" />
      <path d="M-140 -136 L0 -236 L140 -136 Z" fill="#8A5A2B" />
      <path d="M-140 -136 L0 -236 L140 -136" stroke="#6B4423" strokeWidth="8" fill="none" />
      <rect x="-70" y="-100" width="44" height="40" fill={lit ? '#FBBF24' : '#2A1B10'} />
      <rect x="20" y="-90" width="48" height="90" fill="#2A1B10" />
    </g>
  )
}

function Lantern({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-26" r="70" fill="#F59E0B" opacity=".16" className="jf-glow" />
      <rect x="-12" y="-44" width="24" height="34" rx="6" fill="#FDE68A" stroke="#92400E" strokeWidth="3" />
      <path d="M0 -36 C5 -28 5 -22 0 -18 C-5 -22 -5 -28 0 -36Z" fill="#F97316" className="jf-flame" />
      <path d="M-10 -44 Q0 -58 10 -44" stroke="#92400E" strokeWidth="3" fill="none" />
      <rect x="-14" y="-10" width="28" height="8" rx="3" fill="#92400E" />
    </g>
  )
}

function Ground({ c1, c2, y = 760 }: { c1: string; c2: string; y?: number }) {
  return (
    <>
      <path d={`M0 ${y} Q400 ${y - 40} 800 ${y} T1600 ${y} V900 H0Z`} fill={c1} />
      <rect x="0" y={y + 40} width="1600" height={900 - y} fill={c2} />
    </>
  )
}

const SLICE = 'xMidYMax slice'

/* ------------------------------------------------------------------ */
/* Scene shell                                                        */
/* ------------------------------------------------------------------ */

type Line = { t: ReactNode; big?: boolean; gold?: boolean; at?: number }

function Scene({ id, len = 2.6, tag, title, lines, art, align = 'left', label }: { id: string; len?: number; tag: string; title?: ReactNode; lines: Line[]; art: ReactNode; align?: 'left' | 'center'; label: string }) {
  const step = 0.62 / Math.max(lines.length, 1)
  return (
    <section className={`jf-scene jf-${id}`} style={{ height: `${len * 100}vh` } as CSSProperties} aria-label={label}>
      <div className="jf-stage">
        <div className="jf-art" aria-hidden="true">
          {art}
        </div>
        <div className="jf-shade" aria-hidden="true" />
        <div className={`jf-copy jf-${align}`}>
          <span className="jf-tag" data-at="0">
            <i />
            {tag}
          </span>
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
        </div>
        <div className="jf-bars" aria-hidden="true" />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* The film                                                           */
/* ------------------------------------------------------------------ */

const BRICKS: [string, string, string][] = [
  ['HTML', '#7C2D12', '#FED7AA'],
  ['CSS', '#7C2D12', '#FED7AA'],
  ['Bootstrap', '#78350F', '#FDE68A'],
  ['jQuery', '#78350F', '#FDE68A'],
  ['PHP + MySQL', '#713F12', '#FEF08A'],
  ['My own CMS', '#4C1D95', '#DDD6FE'],
  ['WordPress', '#4C1D95', '#DDD6FE'],
  ['CodeIgniter', '#3B0764', '#E9D5FF'],
  ['Angular', '#1E3A8A', '#BFDBFE'],
  ['React · Node', '#0C4A6E', '#BAE6FD'],
  ['Next.js · AWS · AI', '#14532D', '#BBF7D0'],
]
const TEAM = ['#8B8CFF', '#38BDF8', '#F5C451', '#4ADE80', '#F472B6', '#FB923C', '#A78BFA', '#22D3EE', '#FACC15', '#34D399', '#F87171', '#C084FC']

export default function JourneyFilm() {
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const scenes = Array.from(el.querySelectorAll<HTMLElement>('.jf-scene'))
    const marks = scenes.map((s) => Array.from(s.querySelectorAll<HTMLElement>('[data-at]')))
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      scenes.forEach((s, i) => {
        const r = s.getBoundingClientRect()
        if (r.bottom < -vh || r.top > vh * 2) return
        const p = Math.min(1, Math.max(0, -r.top / Math.max(r.height - vh, 1)))
        s.style.setProperty('--p', p.toFixed(4))
        for (const m of marks[i]) m.classList.toggle('on', p >= Number(m.dataset.at))
      })
      const box = el.getBoundingClientRect()
      const done = Math.min(1, Math.max(0, -box.top / Math.max(box.height - vh, 1)))
      bar.current?.style.setProperty('transform', `scaleX(${done.toFixed(4)})`)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="jfilm" ref={root}>
      <div className="jf-progress" aria-hidden="true">
        <div ref={bar} />
      </div>
      <div className="jf-grain" aria-hidden="true" />

      {/* OPENING */}
      <section className="jf-scene jf-open" style={{ height: '200vh' }} aria-label="Opening">
        <div className="jf-stage">
          <div className="jf-art" aria-hidden="true">
            <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
              <defs>
                <linearGradient id="o-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#05050A" />
                  <stop offset="1" stopColor="#1A1330" />
                </linearGradient>
              </defs>
              <rect width="1600" height="900" fill="url(#o-sky)" />
              <g className="jf-open-sky">
                <Stars n={60} h={600} />
                <circle cx="1240" cy="190" r="46" fill="#FEF3C7" className="jf-moon" />
              </g>
              <g className="jf-open-land">
                <path d="M0 720 Q260 640 520 700 T1040 690 T1600 680 V900 H0Z" fill="#120E1E" />
                <Hut x={1180} y={760} s={0.7} />
                <path d="M0 780 Q400 740 800 770 T1600 760 V900 H0Z" fill="#0B0814" />
                <g transform="translate(760 790)">
                  <Dadi x={0} y={0} s={0.62} />
                  <Boy age="small" x={50} y={0} s={0.62} />
                </g>
              </g>
            </svg>
          </div>
          <div className="jf-beam" aria-hidden="true" />
          <div className="jf-copy jf-center jf-opencopy">
            <span className="jf-kicker" data-at="0">
              BASED ON A TRUE STORY
            </span>
            <h1 className="jf-h1">
              <span data-at="0.08">A village boy.</span>
              <span data-at="0.22">A grandmother.</span>
              <span className="gold" data-at="0.36">
                A dream.
              </span>
            </h1>
            <span className="jf-cue" data-at="0">
              Scroll to roll the film ↓
            </span>
          </div>
          <div className="jf-bars" aria-hidden="true" />
        </div>
      </section>

      {/* SCENE 01 · DADI */}
      <Scene
        id="s1"
        label="Scene 1: Dadi"
        tag="SCENE 01 · BIHAR"
        title="Dadi."
        lines={[{ t: 'My mother.', big: true }, { t: 'My father.', big: true }, { t: 'My god.', big: true }, { t: 'My everything.', big: true, gold: true }]}
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="s1-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0B1026" />
                <stop offset="1" stopColor="#3B2240" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#s1-sky)" />
            <Stars n={45} h={480} />
            <circle cx="1300" cy="170" r="54" fill="#FEF3C7" className="jf-moon" />
            <path d="M0 640 Q300 560 640 620 T1280 600 T1600 610 V900 H0Z" fill="#1E1630" />
            <g className="jf-tree">
              <rect x="330" y="560" width="26" height="200" fill="#1A120C" />
              <circle cx="343" cy="540" r="90" fill="#0F1A14" />
              <circle cx="290" cy="580" r="60" fill="#0F1A14" />
              <circle cx="400" cy="585" r="62" fill="#0F1A14" />
            </g>
            <Hut x={1220} y={770} s={0.95} />
            <Ground c1="#2A1A12" c2="#1C120C" y={760} />
            <g className="jf-walk">
              <Dadi x={780} y={790} s={1.05} />
              <Boy age="small" x={872} y={790} s={1.05} />
              <path d="M829 657 q16 4 26 14" stroke={SKIN_DARK} strokeWidth="9" strokeLinecap="round" fill="none" />
            </g>
            <g className="jf-heart">
              <path d="M840 520 c-10 -16 -36 -10 -32 10 c4 16 32 30 32 30 s28 -14 32 -30 c4 -20 -22 -26 -32 -10z" fill="#F472B6" />
            </g>
            <g className="jf-flies">
              {Array.from({ length: 14 }, (_, i) => (
                <circle key={i} cx={200 + ((i * 113) % 1200)} cy={560 + ((i * 47) % 180)} r="3" fill="#FDE68A" style={{ animationDelay: `${(i % 7) * 0.5}s` }} />
              ))}
            </g>
          </svg>
        }
      />

      {/* SCENE 02 · VILLAGE SCHOOL */}
      <Scene
        id="s2"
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="s2-day" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7DD3FC" />
                <stop offset="1" stopColor="#FDE68A" />
              </linearGradient>
              <linearGradient id="s2-eve" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1E1B4B" />
                <stop offset="1" stopColor="#7C2D12" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#s2-day)" />
            <rect width="1600" height="900" fill="url(#s2-eve)" className="jf-dusk" />
            <circle cx="1350" cy="180" r="60" fill="#FDE047" className="jf-sun" />
            <path d="M0 650 Q400 590 800 640 T1600 620 V900 H0Z" fill="#65A30D" opacity=".7" />
            {/* school */}
            <g transform="translate(1110 770)">
              <rect x="-170" y="-190" width="340" height="190" fill="#FEF3C7" />
              <path d="M-200 -186 L0 -280 L200 -186Z" fill="#B45309" />
              <rect x="-130" y="-150" width="160" height="90" fill="#14532D" stroke="#78350F" strokeWidth="8" />
              <text x="-50" y="-112" fill="#F8FAFC" fontSize="26" textAnchor="middle" fontFamily="monospace">A B C</text>
              <text x="-50" y="-76" fill="#F8FAFC" fontSize="22" textAnchor="middle" fontFamily="monospace">1 + 1 = 2</text>
              <rect x="60" y="-110" width="60" height="110" fill="#78350F" />
            </g>
            <Ground c1="#A16207" c2="#854D0E" y={770} />
            {/* the good-school bus passes */}
            <g className="jf-bus">
              <rect x="0" y="660" width="300" height="100" rx="18" fill="#FACC15" />
              <rect x="20" y="676" width="250" height="36" rx="6" fill="#1E293B" />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle key={i} cx={46 + i * 50} cy={694} r="11" fill={SKIN} />
              ))}
              <text x="150" y="745" fontSize="20" fontWeight="700" textAnchor="middle" fill="#1E293B" fontFamily="sans-serif">GOOD SCHOOL</text>
              <circle cx="70" cy="764" r="20" fill="#111827" />
              <circle cx="235" cy="764" r="20" fill="#111827" />
            </g>
            <Boy age="school" x={760} y={800} s={1.1}>
              <rect x="-26" y="-92" width="20" height="40" rx="4" fill="#B91C1C" />
            </Boy>
            {/* evening: Papa teaching by the lantern */}
            <g className="jf-eve-only">
              <Adult x={640} y={800} s={1} shirt="#F1F5F9" pants="#78716C" />
              <Lantern x={700} y={800} s={1.2} />
              <rect x="690" y="700" width="60" height="44" rx="4" fill="#FEF3C7" stroke="#92400E" strokeWidth="3" />
              <path d="M720 700 V744" stroke="#92400E" strokeWidth="2" />
            </g>
          </svg>
        }
      />

      {/* SCENE 03 · MOTIHARI */}
      <Scene
        id="s3"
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <rect width="1600" height="900" fill="#2B2235" />
            <rect x="0" y="0" width="1600" height="900" fill="#3A2E46" opacity=".6" />
            <rect x="300" y="180" width="260" height="200" fill="#1E293B" stroke="#4B3B5A" strokeWidth="14" />
            <circle cx="470" cy="240" r="26" fill="#FEF3C7" opacity=".8" />
            <rect x="0" y="760" width="1600" height="140" fill="#1F1726" />
            {/* calendar: exam day, then a year later */}
            <g transform="translate(1040 210)">
              <rect x="0" y="0" width="230" height="250" rx="12" fill="#F8FAFC" />
              <rect x="0" y="0" width="230" height="56" rx="12" fill="#DC2626" />
              <text x="115" y="38" fill="#fff" fontSize="26" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">12th EXAM</text>
              <text x="115" y="170" fill="#1E293B" fontSize="96" fontWeight="800" textAnchor="middle" fontFamily="sans-serif" className="jf-cal-a">✕</text>
              <text x="115" y="160" fill="#16A34A" fontSize="64" fontWeight="800" textAnchor="middle" fontFamily="sans-serif" className="jf-cal-b">+1 YEAR</text>
            </g>
            <g className="jf-pages">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x="1040" y="266" width="230" height="194" fill="#E2E8F0" style={{ animationDelay: `${i * 0.18}s` }} />
              ))}
            </g>
            {/* desk + teen */}
            <rect x="620" y="650" width="320" height="22" rx="6" fill="#78350F" />
            <rect x="640" y="672" width="16" height="100" fill="#5B3A1E" />
            <rect x="904" y="672" width="16" height="100" fill="#5B3A1E" />
            <Lantern x={880} y={650} s={1} />
            <rect x="700" y="626" width="90" height="24" rx="3" fill="#FDE68A" />
            <Boy age="teen" x={760} y={800} s={1} />
            <g className="jf-pass">
              <rect x="660" y="470" width="300" height="110" rx="14" fill="rgba(5,46,22,.85)" stroke="#4ADE80" strokeWidth="8" transform="rotate(-8 810 525)" />
              <text x="810" y="548" fill="#4ADE80" fontSize="64" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" transform="rotate(-8 810 525)">PASSED</text>
            </g>
          </svg>
        }
      />

      {/* SCENE 04 · BCA */}
      <Scene
        id="s4"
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <radialGradient id="s4-glow" cx="50%" cy="72%" r="45%">
                <stop offset="0" stopColor="#F59E0B" stopOpacity=".45" />
                <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1600" height="900" fill="#0A0A12" />
            <rect width="1600" height="900" fill="url(#s4-glow)" className="jf-glow" />
            <rect x="0" y="780" width="1600" height="120" fill="#140F0A" />
            {/* ghosts of what he did not have */}
            <g className="jf-ghost">
              <g transform="translate(470 330)">
                <rect x="0" y="0" width="200" height="130" rx="10" fill="none" stroke="#475569" strokeWidth="6" />
                <rect x="-24" y="130" width="248" height="16" rx="6" fill="#475569" />
                <line x1="-30" y1="-20" x2="230" y2="160" stroke="#EF4444" strokeWidth="8" strokeLinecap="round" />
              </g>
              <g transform="translate(1040 320)">
                <rect x="0" y="0" width="80" height="150" rx="14" fill="none" stroke="#475569" strokeWidth="6" />
                <line x1="-20" y1="-10" x2="100" y2="160" stroke="#EF4444" strokeWidth="8" strokeLinecap="round" />
              </g>
            </g>
            <Lantern x={900} y={790} s={1.5} />
            {/* books pile */}
            <rect x="600" y="756" width="110" height="18" rx="3" fill="#2563EB" />
            <rect x="606" y="738" width="100" height="18" rx="3" fill="#DC2626" />
            <rect x="612" y="720" width="92" height="18" rx="3" fill="#16A34A" />
            <Boy age="teen" x={780} y={800} s={1.05} />
            <g className="jf-degree">
              <rect x="660" y="470" width="280" height="100" rx="14" fill="#FEF3C7" stroke="#B45309" strokeWidth="6" />
              <text x="800" y="537" fill="#7C2D12" fontSize="54" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">BCA 2013</text>
            </g>
          </svg>
        }
      />

      {/* SCENE 05 · THE DAY DADI SAW ME CRY */}
      <Scene
        id="s5"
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="s5-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#312E81" />
                <stop offset="1" stopColor="#F97316" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#s5-sky)" />
            <circle cx="300" cy="560" r="80" fill="#FDBA74" opacity=".8" />
            {/* part 1: the courtyard */}
            <g className="jf-part1">
              <Hut x={1260} y={770} s={0.9} />
              <Ground c1="#3B2418" c2="#2A1A12" y={770} />
              <Boy age="young" x={860} y={800} s={1} />
              <circle cx="852" cy="640" r="5" fill="#93C5FD" className="jf-tear" />
              <Dadi x={760} y={800} s={1.02} />
              <path d="M786 660 q40 -40 74 -14" stroke={SKIN_DARK} strokeWidth="11" strokeLinecap="round" fill="none" />
            </g>
            {/* part 2: the station */}
            <g className="jf-part2">
              <rect x="0" y="700" width="1600" height="200" fill="#1F1A24" />
              <rect x="0" y="770" width="1600" height="10" fill="#6B7280" />
              <rect x="0" y="800" width="1600" height="10" fill="#6B7280" />
              <g className="jf-train">
                <rect x="820" y="580" width="760" height="180" rx="26" fill="#1D4ED8" />
                <rect x="820" y="704" width="760" height="18" fill="#FBBF24" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <rect key={i} x={860 + i * 118} y="610" width="86" height="64" rx="8" fill="#BFDBFE" />
                ))}
                <circle cx="902" cy="652" r="16" fill={SKIN} />
                <path d="M886 650 a16 16 0 0 1 32 0 q-16 -8 -32 0z" fill={HAIR} />
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <circle key={i} cx={880 + i * 110} cy="770" r="22" fill="#111827" />
                ))}
                <text x="1460" y="652" fill="#1E3A8A" fontSize="28" fontWeight="800" fontFamily="sans-serif">DELHI</text>
              </g>
              <Dadi x={700} y={800} s={1} wave />
              <g className="jf-heart2">
                <path d="M740 520 c-10 -16 -36 -10 -32 10 c4 16 32 30 32 30 s28 -14 32 -30 c4 -20 -22 -26 -32 -10z" fill="#F472B6" />
              </g>
            </g>
          </svg>
        }
      />

      {/* SCENE 06 · DELHI */}
      <Scene
        id="s6"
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
        lines={[{ t: 'Three months on almost nothing.' }, { t: 'Learned and taught at an institute, for no fees.' }, { t: 'A six-month course. A job in three.' }, { t: 'Feb 2016 · AMICI Global Solutions: HIRED.', gold: true, at: 0.72 }]}
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="s6-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#020617" />
                <stop offset="1" stopColor="#1E1B4B" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#s6-sky)" />
            <g className="jf-city">
              {Array.from({ length: 22 }, (_, i) => {
                const w = 60 + ((i * 37) % 60)
                const h = 220 + ((i * 89) % 330)
                const x = i * 74 - 20
                return (
                  <g key={i}>
                    <rect x={x} y={780 - h} width={w} height={h} fill={i % 2 ? '#111827' : '#0F172A'} />
                    {Array.from({ length: Math.floor(h / 46) }, (_, j) => (
                      <rect key={j} x={x + 12} y={800 - h + j * 46} width="10" height="14" fill="#FDE68A" opacity={(i + j) % 3 ? 0.15 : 0.8} />
                    ))}
                  </g>
                )
              })}
            </g>
            <rect x="0" y="780" width="1600" height="120" fill="#0B0B12" />
            <Boy age="young" x={800} y={820} s={0.95}>
              <rect x="-30" y="-150" width="22" height="70" rx="6" fill="#7C2D12" />
            </Boy>
            <g className="jf-stamp jf-st1" data-at="0.3">
              <g transform="rotate(-10 1000 520)">
                <rect x="850" y="470" width="300" height="100" rx="12" fill="rgba(69,10,10,.8)" stroke="#EF4444" strokeWidth="8" />
                <text x="1000" y="540" fill="#EF4444" fontSize="56" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">REJECTED</text>
              </g>
              <text x="1000" y="610" fill="#FCA5A5" fontSize="24" textAnchor="middle" fontFamily="sans-serif">“Work on your English.”</text>
            </g>
            <g className="jf-stamp jf-st2" data-at="0.46">
              <g transform="rotate(8 1260 380)">
                <rect x="1110" y="330" width="300" height="100" rx="12" fill="rgba(69,10,10,.8)" stroke="#EF4444" strokeWidth="8" />
                <text x="1260" y="400" fill="#EF4444" fontSize="56" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">REJECTED</text>
              </g>
              <text x="1260" y="470" fill="#FCA5A5" fontSize="24" textAnchor="middle" fontFamily="sans-serif">“Not the right fit.”</text>
            </g>
            <g className="jf-stamp jf-st3" data-at="0.68">
              <g transform="rotate(-4 820 520)">
                <rect x="660" y="465" width="320" height="110" rx="14" fill="#052E16" stroke="#4ADE80" strokeWidth="10" />
                <text x="820" y="543" fill="#4ADE80" fontSize="76" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">HIRED</text>
              </g>
            </g>
          </svg>
        }
      />

      {/* SCENE 07 · LIFE BEGINS */}
      <Scene
        id="s7"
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <rect width="1600" height="900" fill="#0B0B14" />
            <circle cx="900" cy="420" r="420" fill="#4F46E5" opacity=".08" />
            <rect x="0" y="790" width="1600" height="110" fill="#111118" />
            <g>
              {BRICKS.map(([t, bg, fg], i) => (
                <g key={t} className="jf-brick" data-at={(0.05 + i * 0.065).toFixed(3)}>
                  <rect x={i % 2 ? 832 : 820} y={736 - i * 52} width="210" height="46" rx="10" fill={bg} />
                  <text x={(i % 2 ? 832 : 820) + 105} y={766 - i * 52} fill={fg} fontSize="19" fontWeight="700" textAnchor="middle" fontFamily="monospace">{t}</text>
                </g>
              ))}
            </g>
            <rect x="590" y="680" width="210" height="16" rx="5" fill="#334155" />
            <rect x="605" y="560" width="180" height="120" rx="10" fill="#1E293B" stroke="#475569" strokeWidth="5" />
            <rect x="621" y="576" width="148" height="88" rx="4" fill="#0EA5E9" opacity=".35" className="jf-glow" />
            <Boy age="young" x={695} y={810} s={0.9} />
          </svg>
        }
      />

      {/* SCENE 08 · THE LEAD */}
      <Scene
        id="s8"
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <rect width="1600" height="900" fill="#0C0A1D" />
            <circle cx="820" cy="560" r="330" fill="#8B5CF6" opacity=".1" />
            <rect x="0" y="790" width="1600" height="110" fill="#14112A" />
            {TEAM.map((c, i) => {
              const ang = Math.PI * (0.08 + (i / (TEAM.length - 1)) * 0.84)
              const x = 820 - Math.cos(ang) * 330
              const y = 800 - Math.sin(ang) * 120
              return (
                <g key={c + i} className="jf-mate" data-at={(0.06 + i * 0.04).toFixed(3)}>
                  <g transform={`translate(${x.toFixed(0)} ${y.toFixed(0)})`}>
                    <rect x="-18" y="-80" width="36" height="58" rx="14" fill={c} />
                    <circle cx="0" cy="-98" r="18" fill={SKIN} />
                    <rect x="-14" y="-24" width="28" height="24" rx="6" fill="#1E293B" />
                  </g>
                </g>
              )
            })}
            <Boy age="adult" x={820} y={820} s={1.05} />
          </svg>
        }
      />

      {/* SCENE 09 · TODAY */}
      <Scene
        id="s9"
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="s9-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0EA5E9" />
                <stop offset="1" stopColor="#FDE68A" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#s9-sky)" />
            <circle cx="1250" cy="260" r="90" fill="#FEF08A" className="jf-rise" />
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={i} x={i * 120 - 10} y={780 - (180 + ((i * 71) % 260))} width="100" height={180 + ((i * 71) % 260)} fill="#0F172A" opacity=".55" />
            ))}
            <rect x="0" y="780" width="1600" height="120" fill="#1E293B" />
            <rect x="620" y="690" width="340" height="18" rx="6" fill="#78350F" />
            <rect x="700" y="610" width="190" height="80" rx="8" fill="#0F172A" />
            <rect x="712" y="620" width="166" height="60" rx="4" fill="#22C55E" opacity=".9" className="jf-glow" />
            <text x="795" y="660" fill="#052E16" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="monospace">AI ✓</text>
            <Boy age="adult" x={800} y={830} s={1.05} />
            <g className="jf-cap" data-at="0.62">
              <path d="M760 486 L800 470 L840 486 L800 502Z" fill="#111827" />
              <rect x="786" y="492" width="28" height="14" fill="#111827" />
              <line x1="838" y1="486" x2="840" y2="512" stroke="#FACC15" strokeWidth="3" />
            </g>
          </svg>
        }
      />

      {/* SCENE 10 · HOME */}
      <Scene
        id="s10"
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
        lines={[{ t: 'A good home for Mummy and Papa.' }, { t: 'My best friend became my wife.' }, { t: 'Our little daughter.' }, { t: 'Dadi is not here to see it.', gold: true, big: true, at: 0.66 }]}
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="s10-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0B1026" />
                <stop offset="1" stopColor="#4C1D95" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#s10-sky)" />
            <Stars n={40} h={420} />
            {/* Dadi's star */}
            <g className="jf-dadistar">
              <circle cx="800" cy="150" r="70" fill="#FDE68A" opacity=".25" />
              <path d="M800 112 L810 140 L840 142 L816 160 L824 190 L800 172 L776 190 L784 160 L760 142 L790 140Z" fill="#FEF3C7" />
            </g>
            {/* the new home */}
            <g transform="translate(1240 780)">
              <circle cx="0" cy="-120" r="160" fill="#F59E0B" opacity=".12" />
              <rect x="-160" y="-210" width="320" height="210" fill="#E7E5E4" />
              <path d="M-190 -206 L0 -320 L190 -206Z" fill="#B91C1C" />
              <rect x="-110" y="-160" width="70" height="60" fill="#FBBF24" />
              <rect x="40" y="-160" width="70" height="60" fill="#FBBF24" />
              <rect x="-30" y="-110" width="60" height="110" fill="#78350F" />
            </g>
            <Ground c1="#1F2937" c2="#111827" y={780} />
            <g className="jf-family">
              <Adult x={560} y={810} s={0.95} shirt="#BE185D" pants="#BE185D" hair="#3F3F46" long />
              <Adult x={635} y={810} s={1} shirt="#F1F5F9" pants="#57534E" hair="#A8A29E" />
              <Boy age="adult" x={720} y={810} s={1} />
              <Adult x={800} y={810} s={0.95} shirt="#7C3AED" pants="#7C3AED" long />
              <g transform="translate(856 810) scale(.55)">
                <Adult x={0} y={0} shirt="#F472B6" pants="#F472B6" long />
              </g>
            </g>
            {/* an empty chair with her shawl */}
            <g className="jf-chair">
              <rect x="900" y="690" width="90" height="14" rx="4" fill="#92400E" />
              <rect x="900" y="600" width="14" height="104" fill="#92400E" />
              <rect x="904" y="704" width="10" height="100" fill="#78350F" />
              <rect x="976" y="704" width="10" height="100" fill="#78350F" />
              <path d="M906 604 Q960 590 984 690 L940 694 Q930 640 906 640Z" fill="#EA580C" opacity=".95" />
            </g>
          </svg>
        }
      />

      {/* IN LOVING MEMORY */}
      <section className="jf-scene jf-memory" style={{ height: '220vh' }} aria-label="In loving memory">
        <div className="jf-stage">
          <div className="jf-art" aria-hidden="true">
            <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
              <rect width="1600" height="900" fill="#030306" />
              <Stars n={70} h={900} />
              <g className="jf-mem-dadi">
                <Dadi x={800} y={820} s={1.3}>
                  <circle cx="0" cy="-110" r="150" fill="#FDE68A" opacity=".06" />
                </Dadi>
                <Boy age="small" x={900} y={820} s={1.3} />
              </g>
            </svg>
          </div>
          <div className="jf-copy jf-center">
            <span className="jf-kicker" data-at="0.05">
              IN LOVING MEMORY
            </span>
            <h2 className="jf-forDadi" data-at="0.18">
              For Dadi.
            </h2>
            <p className="jf-line big gold" data-at="0.34">
              My mother, my father, my god, my everything.
            </p>
          </div>
          <div className="jf-bars" aria-hidden="true" />
        </div>
      </section>

      {/* CREDITS */}
      <section className="jf-credits" aria-label="Credits">
        <div className="jf-roll">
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
