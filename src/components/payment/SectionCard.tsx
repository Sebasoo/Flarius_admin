import type { ReactNode } from 'react'

interface SectionCardProps {
  title: string
  children: ReactNode
  className?: string
}

export function SectionCard({ title, children, className = '' }: SectionCardProps) {
  return (
    <section
      className={`flex w-full max-w-[472px] flex-col gap-5 rounded-2xl border border-border-silent p-6 ${className}`}
    >
      <h2 className="text-base font-semibold leading-5 text-text-primary">{title}</h2>
      {children}
    </section>
  )
}
