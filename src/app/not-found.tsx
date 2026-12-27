import type { Metadata } from 'next'
import { NotFoundGame } from '@/components/shared/NotFoundGame'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return <NotFoundGame />
}
