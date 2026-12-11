'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react'

const KEY = 'journey-unlocked'
// Codes that open the film.
const CODES = ['dadimaa', 'Dadimaa']

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}
const readStored = (key: string) => {
  try {
    return sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

type GateProps = {
  children: ReactNode
  /** sessionStorage key that remembers the unlock for this tab. */
  storageKey?: string
  codes?: string[]
  kicker?: string
  title?: string
  text?: string
  button?: string
}

/** Asks for a personal code before a private page (the "My story" film by default) is shown. */
export function JourneyGate({
  children,
  storageKey = KEY,
  codes = CODES,
  kicker = 'A PERSONAL STORY',
  title = 'This chapter is close to my heart.',
  text = 'Enter the code to open the film.',
  button = 'Open the film',
}: GateProps) {
  const stored = useSyncExternalStore(subscribe, () => readStored(storageKey), () => false)
  const [unlockedNow, setUnlockedNow] = useState(false)
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const open = stored || unlockedNow

  useEffect(() => {
    if (open) return
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    inputRef.current?.focus()
    return () => {
      root.style.overflow = prev
    }
  }, [open])

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = new FormData(e.currentTarget).get('code')
    if (typeof value !== 'string' || !value.trim()) return
    if (codes.includes(value.trim())) {
      try {
        sessionStorage.setItem(storageKey, '1')
      } catch {
        // Storage blocked: the page still opens for this visit.
      }
      setUnlockedNow(true)
    } else {
      setError(true)
      inputRef.current?.select()
    }
  }

  return (
    <>
      <div className={open ? undefined : 'jg-locked'} aria-hidden={open ? undefined : true} inert={!open}>
        {children}
      </div>
      {open ? null : (
        <div className="jg" role="dialog" aria-modal="true" aria-labelledby="jg-title">
          <form className="jg-card" onSubmit={onSubmit}>
            <svg className="jg-diya" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="56" r="44" fill="#F59E0B" opacity=".12" />
              <path className="jg-flame" d="M60 22 C70 38 72 50 60 60 C48 50 50 38 60 22Z" fill="#FFD58A" />
              <path d="M28 66 Q60 96 92 66 Z" fill="#B4532A" />
              <ellipse cx="60" cy="66" rx="32" ry="6" fill="#D97706" />
            </svg>
            <span className="jg-kicker">{kicker}</span>
            <h2 id="jg-title" className="jg-title">{title}</h2>
            <p className="jg-text">{text}</p>
            <label className="jg-label" htmlFor="jg-code">
              Code
            </label>
            <input
              ref={inputRef}
              id="jg-code"
              name="code"
              className={error ? 'jg-input jg-err' : 'jg-input'}
              type="password"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Enter code"
              onChange={() => error && setError(false)}
              aria-invalid={error}
              aria-describedby={error ? 'jg-error' : undefined}
            />
            {error ? (
              <span id="jg-error" className="jg-errtext" role="alert">
                That&apos;s not it. Try again.
              </span>
            ) : null}
            <button type="submit" className="jg-btn">
              {button}
            </button>
            <Link href="/" className="jg-back">
              ← Back to home
            </Link>
          </form>
        </div>
      )}
    </>
  )
}
