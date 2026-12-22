import type { Metadata } from 'next'
import JourneyView from '@/views/journey/View'
import { JourneyGate } from '@/components/journey-gate'

export const metadata: Metadata = {
  title: 'My story',
  description: 'From a self-taught web designer in a Bihar village to engineering lead and AI builder: 9 years in five acts.',
  alternates: { canonical: '/journey' },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], type: 'website', siteName: 'Dharmendra Kumar Singh', locale: 'en_IN', url: '/journey', title: 'My story | Dharmendra Kumar Singh', description: 'From a self-taught web designer in a Bihar village to engineering lead and AI builder: 9 years in five acts.' },
  twitter: { card: 'summary_large_image', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], title: 'My story | Dharmendra Kumar Singh', description: 'From a self-taught web designer in a Bihar village to engineering lead and AI builder: 9 years in five acts.' },
}

export default function Page() {
  return (
    <JourneyGate>
      <JourneyView />
    </JourneyGate>
  )
}
