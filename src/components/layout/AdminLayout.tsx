import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

interface AdminLayoutProps {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="flex min-h-screen w-full items-start bg-white">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col gap-6 px-7 py-8">
        <Header />
        {children}
      </div>
    </div>
  )
}
