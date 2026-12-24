'use client'

import { usePathname } from 'next/navigation'
import { Fragment, useEffect, useRef, useState } from 'react'
import './install-prompt.css'

type InstallEvent = Event & { prompt: () => Promise<unknown> }
type Platform = 'ios-chrome' | 'ios-safari' | 'android' | 'desktop' | 'in-app'

const SHOW_AFTER_MS = 2500
// After a visitor closes the popup, wait this many days before showing it again.
const HIDE_DAYS = 14
const CLOSED_KEY = 'install-dismissed-at'

// Chrome and Edge can fire this early, so listen as soon as the file loads.
let installEvent: InstallEvent | null = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    installEvent = e as InstallEvent
  })
}

const STEPS: Record<Platform, string[]> = {
  'ios-chrome': [
    'Tap the Share icon [share] next to the address bar.',
    'Scroll down and tap “Add to Home Screen”. If it’s not there, tap “More” first.',
    'Tap “Add” in the top corner.',
  ],
  'ios-safari': [
    'Tap the Share icon [share]. If you don’t see it, tap ••• first.',
    'Scroll down and tap “Add to Home Screen”. If it’s not there, tap “More” first.',
    'Tap “Add” in the top corner.',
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
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    return /CriOS/.test(ua) ? 'ios-chrome' : 'ios-safari'
  }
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

function ShareIcon() {
  return (
    <svg className="ia-share" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2" />
    </svg>
  )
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

  function dismiss() {
    setOpen(false)
    try {
      localStorage.setItem(CLOSED_KEY, String(Date.now()))
    } catch {}
  }

  // Only the X hides the popup for good. After "Add" it returns on the next
  // visit until the site is installed, so nobody loses the instructions.
  async function add() {
    setOpen(false)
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

  const ios = platform.startsWith('ios')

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
          <button type="button" className="ia-x" onClick={dismiss} aria-label="Close">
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
            <h2 id="ia-title">{ios ? 'Almost done: 3 taps to add the icon' : `Add this site to your ${platform === 'desktop' ? 'computer' : 'Home Screen'}`}</h2>
          </div>
          {ios && <p className="ia-note">iPhone doesn’t let websites add the icon by themselves, so please finish it here:</p>}
          <ol>
            {STEPS[platform].map((step) => (
              <li key={step}>
                {step.split('[share]').map((part, i) => (
                  <Fragment key={i}>
                    {i > 0 && <ShareIcon />}
                    {part}
                  </Fragment>
                ))}
              </li>
            ))}
          </ol>
          {platform === 'in-app' && (
            <button type="button" className="ia-main" onClick={copyLink}>
              {copied ? 'Link copied' : 'Copy link'}
            </button>
          )}
          <button type="button" className="ia-close" onClick={() => dialog.current?.close()}>
            {ios ? 'Got it' : 'Close'}
          </button>
        </div>
      </dialog>
    </>
  )
}
