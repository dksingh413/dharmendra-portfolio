import type { Metadata } from 'next'
import GalleryView from '@/views/gallery/View'
import { JourneyGate } from '@/components/journey-gate'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'A private photo gallery.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/gallery' },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], type: 'website', siteName: 'Dharmendra Kumar Singh', locale: 'en_IN', url: '/gallery', title: 'Gallery | Dharmendra Kumar Singh', description: 'A private photo gallery.' },
  twitter: { card: 'summary_large_image', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], title: 'Gallery | Dharmendra Kumar Singh', description: 'A private photo gallery.' },
}

export default function Page() {
  return (
    <JourneyGate
      storageKey="gallery-unlocked"
      codes={['dadimaa', 'Dadimaa', 'dadi maa', 'Dadi maa', 'Dadi Maa', 'DADIMAA', 'DADI MAA']}
      kicker="PRIVATE GALLERY"
      title="These photos are for my people."
      text="Enter the code to open the gallery."
      button="Open the gallery"
    >
      <GalleryView />
    </JourneyGate>
  )
}
