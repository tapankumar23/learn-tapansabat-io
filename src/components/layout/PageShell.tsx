import type { ReactNode } from 'react'
import { Navbar } from './Navbar'

interface PageShellProps {
  children: ReactNode
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="min-h-screen bg-bg text-text">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 pt-20 pb-16">{children}</main>
    </div>
  )
}
