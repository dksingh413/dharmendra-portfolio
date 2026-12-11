import type { Metadata } from 'next'
import GalleryView from '@/views/gallery/View'
import { JourneyGate } from '@/components/journey-gate'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'A private photo gallery.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/gallery' },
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
