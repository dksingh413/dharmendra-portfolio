import type { Metadata } from 'next'
import ProjectsView from '@/views/projects/View'

export const metadata: Metadata = {
  title: 'All projects',
  description: '30 of 50+ projects: AI products, open-source Python RAG, AI agent and document-AI projects, LLM apps, migrations and production platforms, with my role, the stack and links.',
  alternates: { canonical: '/projects' },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], type: 'website', siteName: 'Dharmendra Kumar Singh', locale: 'en_IN', url: '/projects', title: 'All projects | Dharmendra Kumar Singh', description: '30 of 50+ projects: AI products, open-source Python RAG, AI agent and document-AI projects, LLM apps, migrations and production platforms, with my role, the stack and links.' },
  twitter: { card: 'summary_large_image', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Dharmendra Kumar Singh, Senior Software Engineer (AI)' }], title: 'All projects | Dharmendra Kumar Singh', description: '30 of 50+ projects: AI products, open-source Python RAG, AI agent and document-AI projects, LLM apps, migrations and production platforms, with my role, the stack and links.' },
}

export default function Page() {
  return <ProjectsView />
}
