import type { Metadata } from 'next'
import ExperienceView from '@/views/experience/View'

export const metadata: Metadata = {
  title: 'Experience',
  description: '9 years of roles, a team of 12+ led, CRM and messaging integrations, and live production sites.',
  alternates: { canonical: '/experience' },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], type: 'website', siteName: 'Dharmendra Kumar Singh', locale: 'en_IN', url: '/experience', title: 'Experience | Dharmendra Kumar Singh', description: '9 years of roles, a team of 12+ led, CRM and messaging integrations, and live production sites.' },
  twitter: { card: 'summary_large_image', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], title: 'Experience | Dharmendra Kumar Singh', description: '9 years of roles, a team of 12+ led, CRM and messaging integrations, and live production sites.' },
}

export default function Page() {
  return <ExperienceView />
}
