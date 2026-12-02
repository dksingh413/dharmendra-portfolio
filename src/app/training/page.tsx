import type { Metadata } from 'next'
import TrainingView from '@/views/training/View'

export const metadata: Metadata = {
  title: 'Guest lectures & workshops for colleges in Noida, Greater Noida',
  description:
    'Guest lectures, seminars, hands-on workshops and short courses for universities and colleges in Noida, Greater Noida and Delhi NCR: web development, React, Node.js, AI, DevOps and career prep, by a senior software engineer with 9+ years in EdTech.',
  alternates: { canonical: '/training' },
}

export default function Page() {
  return <TrainingView />
}
