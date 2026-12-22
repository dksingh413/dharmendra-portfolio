import type { Metadata } from 'next'
import TrainingView from '@/views/training/View'

export const metadata: Metadata = {
  title: 'Guest lectures & workshops for colleges in Noida, Greater Noida',
  description:
    'Guest lectures, seminars, hands-on workshops and short courses for universities and colleges in Noida, Greater Noida and Delhi NCR: web development, React, Node.js, AI, DevOps and career prep, by a senior software engineer with 9+ years in EdTech.',
  alternates: { canonical: '/training' },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], type: 'website', siteName: 'Dharmendra Kumar Singh', locale: 'en_IN', url: '/training', title: 'Guest lectures & workshops for colleges in Noida, Greater Noida | Dharmendra Kumar Singh', description: 'Guest lectures, seminars, hands-on workshops and short courses for universities and colleges in Noida, Greater Noida and Delhi NCR: web development, React, Node.js, AI, DevOps and career prep, by a senior software engineer with 9+ years in EdTech.' },
  twitter: { card: 'summary_large_image', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], title: 'Guest lectures & workshops for colleges in Noida, Greater Noida | Dharmendra Kumar Singh', description: 'Guest lectures, seminars, hands-on workshops and short courses for universities and colleges in Noida, Greater Noida and Delhi NCR: web development, React, Node.js, AI, DevOps and career prep, by a senior software engineer with 9+ years in EdTech.' },
}

export default function Page() {
  return <TrainingView />
}
