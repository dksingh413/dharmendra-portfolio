import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import Script from 'next/script'
import { InstallPrompt } from '@/components/install-prompt'
import { SITE } from '@/lib/site'
import { themeInitScript } from '@/lib/theme'
import './globals.css'
// Each page's styles are scoped under its own .pg-* class, so loading them
// together is safe and avoids per-route CSS preloads.
import '@/views/main/styles.css'
import '@/views/projects/styles.css'
import '@/views/journey/styles.css'
import '@/views/journey/film.css'
import '@/views/experience/styles.css'
import '@/views/training/styles.css'
import '@/views/gallery/styles.css'

const geistSans = Geist({ variable: '--font-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | ${SITE.title}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    'Senior Software Engineer',
    'AI engineer',
    'Full stack developer',
    'Next.js',
    'React',
    'Node.js',
    'LLM',
    'RAG',
    'AWS',
    'New Delhi',
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  openGraph: {
    type: 'website',
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} | ${SITE.title}`,
    description: SITE.description,
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} | ${SITE.title}`,
    description: SITE.description,
  },
  alternates: { canonical: '/' },
}

export const viewport: Viewport = {
  themeColor: '#07070A',
  width: 'device-width',
  initialScale: 1,
}

// Google Analytics (same ID as the Framer portfolios)
const GA_ID = 'G-JMJSDMGGL2'
const GA_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${GA_ID}")`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <InstallPrompt />
        {process.env.VERCEL_ENV === 'production' && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{GA_SCRIPT}</Script>
          </>
        )}
      </body>
    </html>
  )
}
