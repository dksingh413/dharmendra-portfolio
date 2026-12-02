import type { Metadata } from 'next'
import ProjectsView from '@/views/projects/View'

export const metadata: Metadata = {
  title: 'All projects',
  description: '27 of 50+ projects: AI products, open-source Python RAG, AI agent and document-AI projects, LLM apps, migrations and production platforms, with my role, the stack and links.',
  alternates: { canonical: '/projects' },
}

export default function Page() {
  return <ProjectsView />
}
