'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import './install-prompt.css'

type InstallEvent = Event & { prompt: () => Promise<unknown> }
type Platform = 'ios' | 'android' | 'desktop' | 'in-app'

const SHOW_AFTER_MS = 2500
// After a visitor closes the popup, wait this many days before showing it again.
const HIDE_DAYS = 14
const CLOSED_KEY = 'install-closed-at'

// Chrome and Edge can fire this early, so listen as soon as the file loads.
let installEvent: InstallEvent | null = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    installEvent = e as InstallEvent
  })
}

const STEPS: Record<Platform, string[]> = {
  ios: [
    'Tap the Share icon near the address bar. If you don’t see it, tap ••• first.',
    'Scroll down and tap “Add to Home Screen”. It may be under “More”.',
    'Tap “Add”. The DKS icon appears on your Home Screen.',
  ],
  android: [
    'Tap the ⋮ menu in your browser.',
    'Tap “Add to Home screen” or “Install app”.',
    'Confirm, and the DKS icon appears on your phone.',
  ],
  desktop: [
    'Chrome or Edge: click the install icon in the address bar.',
    'Safari on Mac: choose File, then “Add to Dock”.',
  ],
  // Browsers inside other apps cannot add to the Home Screen.
  'in-app': ['Copy the link below.', 'Open Safari or Chrome and paste it.', 'Tap “Add” on the popup there.'],
}

function getPlatform(): Platform {
  const ua = navigator.userAgent
  if (/LinkedInApp|Instagram|FBAN|FBAV|; wv\)/.test(ua)) return 'in-app'
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  return /Android/.test(ua) ? 'android' : 'desktop'
}

function shouldShow() {
  const installed =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  if (installed) return false
  try {
    return Date.now() - Number(localStorage.getItem(CLOSED_KEY) || 0) > HIDE_DAYS * 864e5
  } catch {
    return true
  }
}

export function InstallPrompt() {
  const pathname = usePathname()
  const dialog = useRef<HTMLDialogElement>(null)
  const [platform, setPlatform] = useState<Platform | null>(null)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!shouldShow()) return
      setPlatform(getPlatform())
      setOpen(true)
    }, SHOW_AFTER_MS)
    const hide = () => setOpen(false)
    window.addEventListener('appinstalled', hide)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('appinstalled', hide)
    }
  }, [])

  function close() {
    setOpen(false)
    try {
      localStorage.setItem(CLOSED_KEY, String(Date.now()))
    } catch {}
  }

  async function add() {
    close()
    if (installEvent) {
      const event = installEvent
      installEvent = null // each event works only once
      await event.prompt()
      return
    }
    dialog.current?.showModal()
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin)
      setCopied(true)
    } catch {}
  }

  // The journey page opens with its own dialog, so stay out of its way.
  if (!platform || pathname === '/journey') return null

  return (
    <>
      {open && (
        <aside className="ia-banner" aria-label="Add this site to your device">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" width="44" height="44" />
          <p>
            <strong>{platform === 'desktop' ? 'Install this site' : 'Add to Home Screen'}</strong>
            <span>Open it in one tap next time</span>
          </p>
          <button type="button" className="ia-add" onClick={add}>
            Add
          </button>
          <button type="button" className="ia-x" onClick={close} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </aside>
      )}

      <dialog
        ref={dialog}
        className="ia-dialog"
        aria-labelledby="ia-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="ia-body">
          <div className="ia-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon-192.png" alt="" width="52" height="52" />
            <h2 id="ia-title">Add this site to your {platform === 'desktop' ? 'computer' : 'Home Screen'}</h2>
          </div>
          <ol>
            {STEPS[platform].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {platform === 'in-app' && (
            <button type="button" className="ia-main" onClick={copyLink}>
              {copied ? 'Link copied' : 'Copy link'}
            </button>
          )}
          <button type="button" className="ia-close" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
      </dialog>
    </>
  )
}
