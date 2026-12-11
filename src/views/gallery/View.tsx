'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

const PHOTOS = Array.from({ length: 12 }, (_, i) => `/gallery/${String(i + 1).padStart(2, '0')}.jpg`)
const DELAY = 4500
const RM = '(prefers-reduced-motion: reduce)'

function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(RM)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

export default function GalleryView() {
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbsRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  // null until the visitor presses play/pause; until then reduced motion decides.
  const [playChoice, setPlayChoice] = useState<boolean | null>(null)
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(RM).matches, () => false)
  const playing = playChoice ?? !reducedMotion
  const [held, setHeld] = useState(false)
  const total = PHOTOS.length

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current
      if (!track) return
      const next = (i + total) % total
      track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
      setIndex(next)
    },
    [total],
  )

  // Keep the index in step with manual swipes and scrolls.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setIndex(Math.round(track.scrollLeft / Math.max(track.clientWidth, 1))))
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      track.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Re-align after a resize or rotation so a slide is never left half-shown.
  useEffect(() => {
    const onResize = () => {
      const track = trackRef.current
      if (track) track.scrollTo({ left: index * track.clientWidth })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [index])

  const running = playing && !held
  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => {
      if (!document.hidden) goTo(index + 1)
    }, DELAY)
    return () => window.clearTimeout(t)
  }, [running, index, goTo])

  // Keep the active thumbnail visible in the strip.
  useEffect(() => {
    const strip = thumbsRef.current
    const thumb = strip?.children[index] as HTMLElement | undefined
    if (!strip || !thumb) return
    strip.scrollTo({ left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2, behavior: 'smooth' })
  }, [index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goTo(index + 1)
      else if (e.key === 'ArrowLeft') goTo(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, goTo])

  return (
    <div className="pg-gallery">
      <header className="gl-top">
        <Link href="/" className="gl-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gl-logo" src="/brand/dks.svg" alt="" width={57} height={26} />
          <b>
            Dharmendra<span>.</span>
          </b>
        </Link>
        <span className="gl-kicker">PRIVATE GALLERY</span>
        <Link href="/" className="gl-home">
          ← Home
        </Link>
      </header>

      <main className="gl-main">
        <section
          className="gl-stage"
          aria-roledescription="carousel"
          aria-label="Photo gallery"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onTouchStart={() => setHeld(true)}
          onTouchEnd={() => setHeld(false)}
        >
          <div className="gl-track" ref={trackRef}>
            {PHOTOS.map((src, i) => (
              <figure
                key={src}
                className="gl-slide"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}`}
                aria-hidden={i !== index}
              >
                <div className="gl-blur" style={{ backgroundImage: `url(${src})` }} aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Photo ${i + 1}`}
                  loading={i < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                />
              </figure>
            ))}
          </div>

          <button type="button" className="gl-nav gl-prev" onClick={() => goTo(index - 1)} aria-label="Previous photo">
            ‹
          </button>
          <button type="button" className="gl-nav gl-next" onClick={() => goTo(index + 1)} aria-label="Next photo">
            ›
          </button>

          <div className="gl-bar">
            <span className="gl-count" aria-live="polite">
              {String(index + 1).padStart(2, '0')} <i>/ {String(total).padStart(2, '0')}</i>
            </span>
            <button
              type="button"
              className="gl-play"
              onClick={() => setPlayChoice(!playing)}
              aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            >
              {playing ? '❚❚' : '►'}
            </button>
          </div>
          <div className="gl-progress" aria-hidden="true">
            <span key={`${index}-${running}`} className={running ? 'gl-run' : undefined} style={{ animationDuration: `${DELAY}ms` }} />
          </div>
        </section>

        <div className="gl-thumbs" ref={thumbsRef} role="tablist" aria-label="All photos">
          {PHOTOS.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show photo ${i + 1}`}
              className={i === index ? 'gl-thumb on' : 'gl-thumb'}
              onClick={() => goTo(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
