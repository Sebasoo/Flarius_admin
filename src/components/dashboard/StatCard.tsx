import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string
  badge: ReactNode
}

export function StatCard({ label, value, badge }: StatCardProps) {
  return (
    <div className="flex flex-1 flex-col gap-5 rounded-lg border border-border-silent bg-white p-4">
      <p className="text-base leading-5 text-text-secondary">{label}</p>
      <div className="flex flex-col gap-2">
        <p className="text-[32px] font-bold leading-[44px] text-text-primary">{value}</p>
        {badge}
      </div>
    </div>
  )
}
