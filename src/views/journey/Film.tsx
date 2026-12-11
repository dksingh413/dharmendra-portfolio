'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/* ------------------------------------------------------------------ */
/* Characters: one drawing style for every scene, so the boy visibly   */
/* grows up next to Dadi. Feet sit at (0, 0); height is in SVG units.  */
/* ------------------------------------------------------------------ */

const SKIN = '#C68642'
const SKIN_DARK = '#A86B34'
const HAIR = '#1F1A17'

const SHADE = 'rgba(0,0,0,.16)'
const BLUSH = '#F28B82'
const n1 = (v: number) => Math.round(v * 10) / 10

type Age = 'small' | 'school' | 'teen' | 'young' | 'adult'
const AGE: Record<Age, { h: number; head: number; shirt: string; pants: string; shorts?: boolean }> = {
  small: { h: 112, head: 22, shirt: '#FDE68A', pants: '#92400E', shorts: true },
  school: { h: 140, head: 23, shirt: '#F8FAFC', pants: '#1E40AF', shorts: true },
  teen: { h: 182, head: 22, shirt: '#0F766E', pants: '#334155' },
  young: { h: 206, head: 22, shirt: '#E2E8F0', pants: '#1E293B' },
  adult: { h: 214, head: 22, shirt: '#111827', pants: '#1E293B' },
}

type FaceKind = 'boy' | 'man' | 'woman'

/** Head drawn around (0, cy): ears, face, hair, eyes with a highlight, blush. */
function Face({ cy, r, hair = HAIR, kind }: { cy: number; r: number; hair?: string; kind: FaceKind }) {
  const P = (x: number, y: number) => `${n1(x * r)} ${n1(cy + y * r)}`
  const cap = `M${P(-1.06, 0.22)} C${P(-1.2, -1.32)} ${P(1.2, -1.32)} ${P(1.06, 0.22)}`
  const hairPath =
    kind === 'boy'
      ? `${cap} L${P(0.86, -0.2)} L${P(0.62, -0.06)} L${P(0.44, -0.42)} L${P(0.14, -0.12)} L${P(-0.08, -0.46)} L${P(-0.36, -0.1)} L${P(-0.56, -0.44)} L${P(-0.86, -0.04)}Z`
      : kind === 'man'
        ? `${cap} Q${P(0.72, -0.56)} ${P(-0.2, -0.42)} Q${P(-0.72, -0.32)} ${P(-0.92, 0.06)}Z`
        : `${cap} Q${P(0.9, -0.56)} ${P(0, -0.64)} Q${P(-0.9, -0.56)} ${P(-1.06, 0.22)}Z`
  const eye = (sx: number) => (
    <g key={sx}>
      <path d={`M${P(sx * 0.52, -0.02)} q${n1(sx * -0.14 * r)} ${n1(-0.08 * r)} ${n1(sx * -0.28 * r)} 0`} stroke={hair} strokeWidth={n1(r * 0.07)} fill="none" strokeLinecap="round" />
      <ellipse cx={n1(sx * 0.38 * r)} cy={n1(cy + 0.24 * r)} rx={n1(0.12 * r)} ry={n1(0.16 * r)} fill="#1F1A17" />
      <circle cx={n1(sx * 0.38 * r + 0.04 * r)} cy={n1(cy + 0.18 * r)} r={n1(0.045 * r)} fill="#fff" />
      {kind === 'woman' ? <path d={`M${P(sx * 0.5, 0.14)} l${n1(sx * 0.1 * r)} ${n1(-0.06 * r)}`} stroke="#1F1A17" strokeWidth={n1(r * 0.05)} strokeLinecap="round" /> : null}
      <ellipse cx={n1(sx * 0.62 * r)} cy={n1(cy + 0.52 * r)} rx={n1(0.16 * r)} ry={n1(0.08 * r)} fill={BLUSH} opacity=".45" />
    </g>
  )
  return (
    <g>
      <rect x={n1(-0.3 * r)} y={n1(cy + 0.7 * r)} width={n1(0.6 * r)} height={n1(0.6 * r)} fill={SKIN_DARK} />
      {kind !== 'woman' ? (
        <>
          <circle cx={n1(-0.98 * r)} cy={n1(cy + 0.18 * r)} r={n1(0.2 * r)} fill={SKIN_DARK} />
          <circle cx={n1(0.98 * r)} cy={n1(cy + 0.18 * r)} r={n1(0.2 * r)} fill={SKIN_DARK} />
        </>
      ) : null}
      <ellipse cx="0" cy={cy} rx={r} ry={n1(r * 1.04)} fill={SKIN} />
      <path d={`M${P(0.55, 0.75)} Q${P(1, 0.4)} ${P(1, 0)} L${P(1, 0.5)} Q${P(0.8, 0.95)} ${P(0, 1.04)}Z`} fill={SHADE} />
      <path d={hairPath} fill={hair} />
      <path d={`M${P(-0.5, -0.76)} Q${P(0, -0.98)} ${P(0.46, -0.78)}`} stroke="#fff" strokeOpacity=".22" strokeWidth={n1(r * 0.09)} fill="none" strokeLinecap="round" />
      {eye(-1)}
      {eye(1)}
      <path d={`M${P(0, 0.38)} q${n1(0.07 * r)} ${n1(0.1 * r)} ${n1(-0.02 * r)} ${n1(0.14 * r)}`} stroke={SKIN_DARK} strokeWidth={n1(r * 0.06)} fill="none" strokeLinecap="round" />
      <path d={`M${P(-0.2, 0.62)} q${n1(0.2 * r)} ${n1(0.15 * r)} ${n1(0.4 * r)} 0`} stroke="#7C2D12" strokeWidth={n1(r * 0.07)} fill="none" strokeLinecap="round" />
      {kind === 'woman' ? <circle cx="0" cy={n1(cy - 0.14 * r)} r={n1(0.07 * r)} fill="#DC2626" /> : null}
    </g>
  )
}

/** A standing figure in shirt and trousers (or shorts). Feet at (0, 0). */
function Body({ h, head, shirt, pants, shorts, hair = HAIR, kind }: { h: number; head: number; shirt: string; pants: string; shorts?: boolean; hair?: string; kind: FaceKind }) {
  const w = h * 0.2
  const legH = h * (shorts ? 0.34 : 0.42)
  const T = h - head * 2 - 4
  const top = -T
  const bottom = -legH + 4
  const torso = T - legH
  const leg = shorts ? SKIN : pants
  const sleeve = kind === 'man' || h > 200 ? 0.82 : 0.42
  const arm = (sx: number) => (
    <g className={sx < 0 ? 'jf-arm-l' : 'jf-arm-r'}>
      <rect x={n1(sx < 0 ? -w * 0.9 : w * 0.6)} y={n1(top + 5)} width={n1(w * 0.3)} height={n1(torso * sleeve)} rx={n1(w * 0.15)} fill={shirt} />
      <rect x={n1(sx < 0 ? -w * 0.87 : w * 0.63)} y={n1(top + torso * sleeve - 2)} width={n1(w * 0.24)} height={n1(torso * (0.92 - sleeve))} rx={n1(w * 0.12)} fill={SKIN_DARK} />
      <circle cx={n1(sx * w * 0.75)} cy={n1(top + torso * 0.92)} r={n1(w * 0.15)} fill={SKIN} />
    </g>
  )
  return (
    <>
      <rect x={n1(-w * 0.52)} y={n1(-legH)} width={n1(w * 0.42)} height={n1(legH)} rx={n1(w * 0.16)} fill={leg} />
      <rect x={n1(w * 0.1)} y={n1(-legH)} width={n1(w * 0.42)} height={n1(legH)} rx={n1(w * 0.16)} fill={leg} />
      <rect x={n1(w * 0.1)} y={n1(-legH)} width={n1(w * 0.42)} height={n1(legH)} rx={n1(w * 0.16)} fill={SHADE} />
      <rect x={n1(-w * 0.62)} y={n1(-w * 0.16)} width={n1(w * 0.54)} height={n1(w * 0.2)} rx={n1(w * 0.1)} fill={shorts ? '#78350F' : '#111827'} />
      <rect x={n1(w * 0.08)} y={n1(-w * 0.16)} width={n1(w * 0.54)} height={n1(w * 0.2)} rx={n1(w * 0.1)} fill={shorts ? '#78350F' : '#111827'} />
      {shorts ? <rect x={n1(-w * 0.6)} y={n1(-legH - 4)} width={n1(w * 1.2)} height={n1(legH * 0.48)} rx="6" fill={pants} /> : null}
      {arm(-1)}
      {arm(1)}
      <path
        d={`M${n1(-w * 0.62)} ${n1(bottom)} L${n1(-w * 0.66)} ${n1(top + w * 0.35)} Q${n1(-w * 0.62)} ${n1(top)} ${n1(-w * 0.2)} ${n1(top)} L${n1(w * 0.2)} ${n1(top)} Q${n1(w * 0.62)} ${n1(top)} ${n1(w * 0.66)} ${n1(top + w * 0.35)} L${n1(w * 0.62)} ${n1(bottom)}Z`}
        fill={shirt}
      />
      <path d={`M${n1(w * 0.22)} ${n1(top)} Q${n1(w * 0.62)} ${n1(top)} ${n1(w * 0.66)} ${n1(top + w * 0.35)} L${n1(w * 0.62)} ${n1(bottom)} L${n1(w * 0.3)} ${n1(bottom)}Z`} fill={SHADE} />
      <path d={`M${n1(-w * 0.2)} ${n1(top)} L0 ${n1(top + w * 0.3)} L${n1(w * 0.2)} ${n1(top)}Z`} fill={SKIN_DARK} />
      <path d={`M${n1(-w * 0.26)} ${n1(top)} L0 ${n1(top + w * 0.34)} L${n1(w * 0.26)} ${n1(top)}`} stroke="rgba(0,0,0,.25)" strokeWidth="2" fill="none" />
      {[0.5, 0.75].map((k) => (
        <circle key={k} cx="0" cy={n1(top + w * 0.3 + (torso - w * 0.3) * k)} r={n1(w * 0.05)} fill="rgba(0,0,0,.25)" />
      ))}
      {!shorts ? <rect x={n1(-w * 0.62)} y={n1(bottom - 7)} width={n1(w * 1.24)} height="5" fill="rgba(0,0,0,.35)" /> : null}
      <Face cy={n1(top - head + 1)} r={head} hair={hair} kind={kind} />
    </>
  )
}

function Boy({ age, x, y, s = 1, flip, cls, children }: { age: Age; x: number; y: number; s?: number; flip?: boolean; cls?: string; children?: ReactNode }) {
  const a = AGE[age]
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={cls}>
      <ellipse cx="0" cy="2" rx={n1(a.h * 0.26)} ry="6" fill="#000" opacity=".25" />
      <g className="jf-idle">
        <Body h={a.h} head={a.head} shirt={a.shirt} pants={a.pants} shorts={a.shorts} kind={age === 'adult' ? 'man' : 'boy'} />
        {children}
      </g>
    </g>
  )
}

function Dadi({ x, y, s = 1, flip, cls, wave, children }: { x: number; y: number; s?: number; flip?: boolean; cls?: string; wave?: boolean; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={cls}>
      <ellipse cx="0" cy="2" rx="52" ry="7" fill="#000" opacity=".25" />
      <g className="jf-idle slow">
        {/* walking stick */}
        <path d="M48 0 L34 -84 q-2 -10 -13 -9" stroke="#78350F" strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* saree, pleats, gold border */}
        <path d="M-42 0 L-32 -148 Q0 -168 32 -148 L44 0 Z" fill="#C2410C" />
        <path d="M-4 -70 L-9 0 M6 -70 L6 0 M16 -70 L21 0" stroke="rgba(0,0,0,.18)" strokeWidth="3" />
        <path d="M-42 0 L44 0 L43 -14 L-41 -14Z" fill="#FBBF24" />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={-36 + i * 9.4} cy="-7" r="2" fill="#B45309" />
        ))}
        <path d="M-32 -148 Q0 -168 32 -148 L24 -60 Q-6 -36 -38 -18 Z" fill="#EA580C" />
        <path d="M-20 -140 Q-10 -100 -30 -40 M0 -150 Q6 -110 -6 -60" stroke="rgba(0,0,0,.12)" strokeWidth="3" fill="none" />
        <path d="M24 -60 Q-6 -36 -38 -18" stroke="#FBBF24" strokeWidth="6" fill="none" />
        <path d="M14 -160 Q30 -154 32 -148 L44 0 L24 0Z" fill={SHADE} />
        {/* arm with blouse sleeve and bangles */}
        <g className={wave ? 'jf-wave' : undefined}>
          <rect x="23" y="-144" width="15" height="26" rx="7" fill="#7C2D12" />
          <rect x="25" y="-124" width="12" height="44" rx="6" fill={SKIN_DARK} />
          <rect x="24" y="-94" width="14" height="4" rx="2" fill="#FBBF24" />
          <rect x="24" y="-88" width="14" height="3" rx="1.5" fill="#DC2626" />
          <circle cx="31" cy="-80" r="7.5" fill={SKIN} />
        </g>
        {/* head: grey hair, pallu, round glasses, smiling eyes */}
        <rect x="-8" y="-162" width="16" height="16" fill={SKIN_DARK} />
        <ellipse cx="0" cy="-178" rx="26" ry="27" fill={SKIN} />
        <path d="M14 -158 Q26 -166 26 -178 L26 -168 Q22 -154 4 -151Z" fill={SHADE} />
        <path d="M-25 -182 Q-23 -205 0 -205 Q23 -205 25 -182 Q12 -196 0 -193 Q-12 -196 -25 -182Z" fill="#D6D3D1" />
        <path d="M0 -205 L0 -193" stroke="#A8A29E" strokeWidth="1.5" />
        <path d="M-34 -166 Q-38 -228 0 -230 Q38 -228 34 -166 L32 -148 Q34 -212 0 -214 Q-34 -212 -32 -148Z" fill="#EA580C" />
        <path d="M-32 -148 Q-34 -212 0 -214 Q34 -212 32 -148" stroke="#FBBF24" strokeWidth="4" fill="none" />
        <circle cx="0" cy="-187" r="2.6" fill="#DC2626" />
        <path d="M-15 -177 q5 -5 10 0 M5 -177 q5 -5 10 0" stroke="#3F2A1D" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <g stroke="#57534E" strokeWidth="1.8" fill="rgba(255,255,255,.14)">
          <circle cx="-10" cy="-177" r="8.5" />
          <circle cx="10" cy="-177" r="8.5" />
        </g>
        <path d="M-1.5 -178 h3 M-18.5 -178 l-6 -2 M18.5 -178 l6 -2" stroke="#57534E" strokeWidth="1.8" />
        <path d="M0 -171 q3 4 -1 6" stroke={SKIN_DARK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M-8 -162 q8 7 16 0" stroke="#7C2D12" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M-13 -164 q-2 3 0 6 M13 -164 q2 3 0 6" stroke={SKIN_DARK} strokeWidth="1.4" fill="none" />
        <ellipse cx="-17" cy="-165" rx="4.5" ry="2.4" fill={BLUSH} opacity=".45" />
        <ellipse cx="17" cy="-165" rx="4.5" ry="2.4" fill={BLUSH} opacity=".45" />
        {children}
      </g>
    </g>
  )
}

function Adult({ x, y, s = 1, shirt, pants, hair = HAIR, long, cls }: { x: number; y: number; s?: number; shirt: string; pants: string; hair?: string; long?: boolean; cls?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className={cls}>
      <ellipse cx="0" cy="2" rx="40" ry="6" fill="#000" opacity=".25" />
      {long ? (
        <>
          <path d="M-23 -178 Q-32 -122 -18 -104 L18 -104 Q32 -122 23 -178Z" fill={hair} />
          <path d="M-32 0 Q-30 -70 -26 -128 Q0 -142 26 -128 Q30 -70 32 0Z" fill={shirt} />
          <path d="M10 -138 Q26 -132 26 -128 Q30 -70 32 0 L14 0Z" fill={SHADE} />
          <path d="M-32 0 L32 0 L31.6 -10 L-31.6 -10Z" fill="#FBBF24" opacity=".8" />
          <path d="M-26 -128 Q4 -112 31 -42 L22 -37 Q0 -100 -28 -114Z" fill="#fff" opacity=".3" />
          <rect x="-35" y="-126" width="12" height="52" rx="6" fill={shirt} />
          <rect x="23" y="-126" width="12" height="52" rx="6" fill={shirt} />
          <rect x="-35" y="-126" width="12" height="52" rx="6" fill={SHADE} opacity=".4" />
          <circle cx="-29" cy="-72" r="6.5" fill={SKIN} />
          <circle cx="29" cy="-72" r="6.5" fill={SKIN} />
          <Face cy={-170} r={22} hair={hair} kind="woman" />
        </>
      ) : (
        <Body h={197} head={22} shirt={shirt} pants={pants} hair={hair} kind="man" />
      )}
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

function Clouds({ y = 140, tone = '#fff', o = 0.85 }: { y?: number; tone?: string; o?: number }) {
  return (
    <g className="jf-clouds" opacity={o}>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="jf-cloud" style={{ animationDelay: `${-i * 9}s` }}>
          <ellipse cx={200 + i * 420} cy={y + (i % 2) * 70} rx="90" ry="30" fill={tone} />
          <ellipse cx={250 + i * 420} cy={y - 16 + (i % 2) * 70} rx="60" ry="34" fill={tone} />
        </g>
      ))}
    </g>
  )
}

function Birds({ y = 200, c = '#1E1B4B' }: { y?: number; c?: string }) {
  return (
    <g className="jf-birds">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${i * 46} ${y + (i % 2) * 22} q12 -12 24 0 q12 -12 24 0`} stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" />
      ))}
    </g>
  )
}

function Rain() {
  return (
    <g className="jf-rain">
      {Array.from({ length: 70 }, (_, i) => (
        <line key={i} x1={(i * 233) % 1600} y1={(i * 97) % 900} x2={((i * 233) % 1600) - 8} y2={((i * 97) % 900) + 26} stroke="#93C5FD" strokeWidth="2" opacity=".35" style={{ animationDelay: `${(i % 10) * -0.09}s` }} />
      ))}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Scene shell                                                        */
/* ------------------------------------------------------------------ */

type Line = { t: ReactNode; big?: boolean; gold?: boolean; at?: number }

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
                <g className="jf-open-walk">
                  <Dadi x={760} y={790} s={0.62} />
                  <Boy age="small" x={810} y={790} s={0.62} />
                </g>
                <g className="jf-flies">
                  {Array.from({ length: 12 }, (_, i) => (
                    <circle key={i} cx={260 + ((i * 131) % 1100)} cy={640 + ((i * 37) % 120)} r="3" fill="#FDE68A" style={{ animationDelay: `${(i % 6) * 0.6}s` }} />
                  ))}
                </g>
              </g>
            </svg>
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
        hi="उनकी गोद ही मेरा पहला घर थी।"
        label="Scene 1: Dadi"
        tag="SCENE 01 · BIHAR"
        title="Dadi."
        lines={[{ t: 'She raised me.' }, { t: 'She fed me before she ate.' }, { t: 'She prayed for me every night.' }, { t: 'She was my whole world.', big: true, gold: true }]}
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="fa-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F59E0B" />
                <stop offset=".55" stopColor="#FDE68A" />
                <stop offset="1" stopColor="#FEF3C7" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#fa-sky)" />
            <circle cx="260" cy="300" r="80" fill="#FFFBEB" className="jf-rise" />
            <Clouds y={170} o={0.6} />
            <Birds y={210} c="#78350F" />
            {/* the field: rows of green crop */}
            <path d="M0 600 Q400 560 800 600 T1600 590 V900 H0Z" fill="#65A30D" />
            <g className="jf-crop">
              {Array.from({ length: 40 }, (_, i) => (
                <path key={i} d={`M${i * 42 + 10} 700 q6 -40 0 -70 M${i * 42 + 10} 700 q-14 -30 -20 -50 M${i * 42 + 10} 700 q16 -26 22 -44`} stroke="#3F6212" strokeWidth="4" fill="none" strokeLinecap="round" style={{ animationDelay: `${(i % 7) * -0.4}s` }} />
              ))}
            </g>
            <rect x="0" y="760" width="1600" height="140" fill="#854D0E" />
            {/* Papa in the field with his spade */}
            <g className="jf-papa">
              <Adult x={640} y={790} s={1.08} shirt="#F1F5F9" pants="#78716C" hair="#44403C" />
              <g className="jf-dig">
                <line x1="676" y1="640" x2="716" y2="790" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
                <path d="M704 772 l28 -8 l8 30 l-28 8z" fill="#9CA3AF" />
              </g>
              <path d="M612 602 q14 -18 30 -18 q18 0 30 18" fill="#FBBF24" />
            </g>
            {/* Mummy at home, by the chulha */}
            <g transform="translate(1080 790)">
              <rect x="-120" y="-150" width="240" height="150" fill="#A16207" />
              <path d="M-150 -146 L0 -240 L150 -146Z" fill="#78350F" />
              <rect x="-40" y="-110" width="64" height="110" fill="#3F2A1D" />
            </g>
            <g className="jf-smoke">
              <circle cx="1240" cy="700" r="12" fill="#E7E5E4" />
              <circle cx="1250" cy="680" r="16" fill="#E7E5E4" />
              <circle cx="1238" cy="656" r="20" fill="#E7E5E4" />
            </g>
            <rect x="1214" y="730" width="54" height="40" rx="10" fill="#57534E" />
            <path d="M1232 730 C1238 716 1244 716 1250 730Z" fill="#F97316" className="jf-flame" />
            <Adult x={1170} y={800} s={1} shirt="#BE185D" pants="#BE185D" long hair="#1F1A17" />
          </svg>
        }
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
            <Clouds y={150} />
            <Birds y={230} />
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="cr-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1F2937" />
                <stop offset="1" stopColor="#57534E" />
              </linearGradient>
              <radialGradient id="cr-light" cx="50%" cy="80%" r="40%">
                <stop offset="0" stopColor="#FCD34D" stopOpacity=".55" />
                <stop offset="1" stopColor="#FCD34D" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#cr-sky)" />
            <rect x="0" y="770" width="1600" height="130" fill="#292524" />
            {/* the crowd: grey, all walking the same way */}
            <g className="jf-crowd">
              {Array.from({ length: 26 }, (_, i) => {
                const x = (i * 131) % 1700 - 50
                const y = 770 + (i % 3) * 18
                const sc = 0.75 + (i % 4) * 0.08
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${sc})`} opacity={0.35 + (i % 3) * 0.12}>
                    <rect x="-16" y="-150" width="32" height="70" rx="12" fill="#6B7280" />
                    <rect x="-14" y="-82" width="12" height="82" rx="5" fill="#4B5563" />
                    <rect x="2" y="-82" width="12" height="82" rx="5" fill="#4B5563" />
                    <circle cx="0" cy="-168" r="18" fill="#9CA3AF" />
                  </g>
                )
              })}
            </g>
            {/* him: the only one in colour, light gathering around him */}
            <circle cx="800" cy="700" r="260" fill="url(#cr-light)" className="jf-crowd-light" />
            <g className="jf-crowd-boy">
              <Boy age="teen" x={800} y={820} s={1.15}>
                <rect x="10" y="-120" width="34" height="44" rx="4" fill="#2563EB" />
                <rect x="14" y="-116" width="26" height="36" rx="2" fill="#DBEAFE" />
              </Boy>
            </g>
          </svg>
        }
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
            <Birds y={260} c="#1E1B4B" />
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="te-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0F172A" />
                <stop offset="1" stopColor="#1E293B" />
              </linearGradient>
              <radialGradient id="te-lamp" cx="50%" cy="20%" r="60%">
                <stop offset="0" stopColor="#FDE68A" stopOpacity=".45" />
                <stop offset="1" stopColor="#FDE68A" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#te-sky)" />
            {/* night window with city lights */}
            <rect x="1070" y="120" width="200" height="180" fill="#020617" stroke="#334155" strokeWidth="10" />
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={1084 + (i % 5) * 36} y={210 + Math.floor(i / 5) * 40} width="12" height="16" fill="#FDE68A" opacity={i % 3 ? 0.25 : 0.85} />
            ))}
            <rect x="0" y="0" width="1600" height="900" fill="url(#te-lamp)" />
            {/* the lamp */}
            <line x1="860" y1="0" x2="860" y2="110" stroke="#475569" strokeWidth="4" />
            <path d="M810 110 h100 l-24 40 h-52z" fill="#FBBF24" className="jf-flame" />
            <rect x="0" y="770" width="1600" height="130" fill="#1C1917" />
            {/* whiteboard with his first lesson */}
            <rect x="660" y="250" width="360" height="250" rx="8" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="12" />
            <text x="690" y="315" fill="#2563EB" fontSize="30" fontFamily="monospace" className="jf-chalk">{'<html>'}</text>
            <text x="716" y="370" fill="#16A34A" fontSize="30" fontFamily="monospace" className="jf-chalk2">{'<h1>Hi</h1>'}</text>
            <text x="690" y="425" fill="#2563EB" fontSize="30" fontFamily="monospace" className="jf-chalk2">{'</html>'}</text>
            {/* him, teaching */}
            <Boy age="young" x={950} y={790} s={0.95} />
            {/* the students, in the front row */}
            {Array.from({ length: 5 }, (_, i) => (
              <g key={i} transform={`translate(${690 + i * 58} ${820 + (i % 2) * 10}) scale(.6)`}>
                <rect x="-20" y="-110" width="40" height="64" rx="14" fill={['#F8FAFC', '#FDE68A', '#BFDBFE', '#FBCFE8', '#BBF7D0'][i]} />
                <circle cx="0" cy="-130" r="22" fill={SKIN} />
                <path d="M-22 -134 a22 22 0 0 1 44 0 q-22 -10 -44 0z" fill={HAIR} />
                <rect x="14" y="-150" width="9" height="44" rx="4" fill={SKIN_DARK} className="jf-hand" style={{ animationDelay: `${(i % 3) * 0.6}s` }} />
              </g>
            ))}
            <g className="jf-stamp" data-at="0.45">
              <g transform="rotate(-6 1170 420)">
                <rect x="1060" y="380" width="220" height="80" rx="12" fill="#052E16" stroke="#4ADE80" strokeWidth="7" />
                <text x="1170" y="434" fill="#4ADE80" fontSize="38" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">RENT PAID</text>
              </g>
            </g>
            <g className="jf-stamp" data-at="0.55">
              <g transform="rotate(5 1170 540)">
                <rect x="1060" y="500" width="220" height="80" rx="12" fill="#1E1B4B" stroke="#A78BFA" strokeWidth="7" />
                <text x="1170" y="552" fill="#C4B5FD" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">FEES PAID</text>
              </g>
            </g>
          </svg>
        }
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
            <Rain />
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
            <Clouds y={170} o={0.7} />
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <rect width="1600" height="900" fill="#FEF3C7" />
            <rect x="0" y="0" width="1600" height="900" fill="#FDE68A" opacity=".35" />
            <rect x="1180" y="160" width="120" height="200" fill="#BAE6FD" stroke="#A16207" strokeWidth="10" />
            <rect x="0" y="770" width="1600" height="130" fill="#B45309" />
            {/* the door, where he stands and watches */}
            <rect x="610" y="420" width="150" height="350" fill="#78350F" />
            <rect x="622" y="432" width="126" height="338" fill="#FFFBEB" />
            <Boy age="adult" x={685} y={780} s={0.95} />
            <g className="jf-heart3">
              <path d="M685 520 c-10 -16 -36 -10 -32 10 c4 16 32 30 32 30 s28 -14 32 -30 c4 -20 -22 -26 -32 -10z" fill="#F472B6" />
            </g>
            {/* blackboard */}
            <rect x="790" y="230" width="380" height="240" rx="8" fill="#14532D" stroke="#78350F" strokeWidth="12" />
            <text x="980" y="320" fill="#F8FAFC" fontSize="44" textAnchor="middle" fontFamily="monospace" className="jf-chalk">क ख ग</text>
            <text x="980" y="400" fill="#F8FAFC" fontSize="34" textAnchor="middle" fontFamily="monospace" className="jf-chalk2">A B C · 1 2 3</text>
            {/* her, teaching */}
            <g className="jf-teach">
              <Adult x={1010} y={790} s={1} shirt="#7C3AED" pants="#7C3AED" long />
              <line x1="984" y1="650" x2="930" y2="560" stroke={SKIN_DARK} strokeWidth="10" strokeLinecap="round" className="jf-point" />
            </g>
            {/* the children, hands going up */}
            {Array.from({ length: 5 }, (_, i) => (
              <g key={i} transform={`translate(${800 + i * 62} ${830 + (i % 2) * 10}) scale(.6)`}>
                <rect x="-20" y="-110" width="40" height="64" rx="14" fill={['#F8FAFC', '#FDE68A', '#BFDBFE', '#FBCFE8', '#BBF7D0'][i]} />
                <circle cx="0" cy="-130" r="22" fill={SKIN} />
                <path d="M-22 -134 a22 22 0 0 1 44 0 q-22 -10 -44 0z" fill={HAIR} />
                <rect x="14" y="-150" width="9" height="44" rx="4" fill={SKIN_DARK} className="jf-hand" style={{ animationDelay: `${(i % 3) * 0.5}s` }} />
              </g>
            ))}
          </svg>
        }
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
        art={
          <svg viewBox="0 0 1600 900" preserveAspectRatio={SLICE}>
            <defs>
              <linearGradient id="tr-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7C2D12" />
                <stop offset=".5" stopColor="#F59E0B" />
                <stop offset="1" stopColor="#FDE68A" />
              </linearGradient>
              <radialGradient id="tr-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="#FEF3C7" stopOpacity=".9" />
                <stop offset="1" stopColor="#FEF3C7" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#tr-sky)" />
            <circle cx="1160" cy="560" r="90" fill="#FFFBEB" opacity=".85" />
            <Clouds y={150} o={0.4} />
            <Birds y={190} c="#7C2D12" />
            {/* Dadi, watching from the sky */}
            <g className="jf-tree-dadi">
              <circle cx="1150" cy="300" r="120" fill="url(#tr-glow)" />
              <Dadi x={1150} y={400} s={0.62} />
            </g>
            <path d="M0 720 Q400 680 800 712 T1600 700 V900 H0Z" fill="#65A30D" />
            <rect x="0" y="790" width="1600" height="110" fill="#3F6212" />
            {/* the tree */}
            <path d="M840 790 C846 700 830 600 812 520 L868 520 C858 600 870 700 900 790Z" fill="#78350F" />
            <path d="M836 600 C800 560 760 540 720 540 M862 580 C900 540 950 530 990 540" stroke="#78350F" strokeWidth="18" fill="none" strokeLinecap="round" />
            <g className="jf-canopy">
              <circle cx="700" cy="460" r="120" fill="#3F6212" />
              <circle cx="1000" cy="460" r="125" fill="#3F6212" />
              <circle cx="850" cy="380" r="160" fill="#4D7C0F" />
              <circle cx="760" cy="350" r="110" fill="#65A30D" />
              <circle cx="950" cy="360" r="105" fill="#65A30D" />
            </g>
            {/* the fruit, one by one */}
            {[
              [720, 470],
              [800, 330],
              [900, 420],
              [980, 330],
              [1040, 480],
              [660, 400],
              [860, 260],
              [940, 510],
            ].map(([fx, fy], i) => (
              <circle key={i} cx={fx} cy={fy} r="17" fill="#F97316" stroke="#FDE68A" strokeWidth="3" className="jf-fruit" style={{ animationDelay: `${1.4 + i * 0.35}s` }} />
            ))}
            {/* him, his wife, and their daughter */}
            <Boy age="adult" x={770} y={800} s={0.95} />
            <g>
              <Adult x={930} y={800} s={0.95} shirt="#BE185D" pants="#BE185D" long />
              <g className="jf-baby">
                <ellipse cx="900" cy="700" rx="26" ry="20" fill="#FDE68A" />
                <circle cx="884" cy="688" r="13" fill={SKIN} />
                <path d="M873 684 q11 -10 22 0" fill={HAIR} />
                <circle cx="880" cy="690" r="1.6" fill="#1F1A17" />
              </g>
            </g>
            <g className="jf-heart3">
              <path d="M850 640 c-8 -13 -30 -8 -26 8 c3 13 26 24 26 24 s23 -11 26 -24 c4 -16 -18 -21 -26 -8z" fill="#F472B6" />
            </g>
          </svg>
        }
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
              <g className={litEnd ? 'jf-memstar lit' : 'jf-memstar'}>
                <circle cx="800" cy="150" r="80" fill="#FDE68A" opacity=".22" />
                <path d="M800 108 L811 138 L844 140 L818 160 L827 192 L800 173 L773 192 L782 160 L756 140 L789 138Z" fill="#FEF3C7" />
              </g>
              <g className="jf-mem-dadi">
                <Dadi x={800} y={820} s={1.3}>
                  <circle cx="0" cy="-110" r="150" fill="#FDE68A" opacity=".06" />
                </Dadi>
                <Boy age="small" x={900} y={820} s={1.3} />
              </g>
            </svg>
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
