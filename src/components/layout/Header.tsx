import { ChevronDown, Settings } from 'lucide-react'
import { usePayments } from '../../context/PaymentContext'
import { formatBalance } from '../payment/types'

const avatarUrl =
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face'

export function Header() {
  const { balance } = usePayments()

  return (
    <header className="flex w-full items-center justify-between">
      <div className="flex items-center gap-4 rounded-lg border border-border-silent px-4 py-2.5">
        <div className="flex flex-col gap-1">
          <span className="text-sm leading-4 text-text-secondary">Company balance</span>
          <span className="text-base font-semibold leading-5 text-text-primary transition-all">
            {formatBalance(balance)}
          </span>
        </div>
        <button
          type="button"
          className="rounded-md p-1 text-text-secondary transition-colors hover:bg-bg-primary"
          aria-label="Balance settings"
        >
          <Settings className="size-5" strokeWidth={1.75} />
        </button>
      </div>

      <button
        type="button"
        className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-bg-primary/60"
      >
        <img
          src={avatarUrl}
          alt="Christopher S."
          className="size-10 rounded-full object-cover"
        />
        <div className="flex flex-col items-start text-left">
          <span className="text-sm font-semibold leading-5 text-text-primary">Christopher S.</span>
          <span className="text-sm leading-4 text-text-secondary">Admin</span>
        </div>
        <ChevronDown className="size-5 text-text-secondary" strokeWidth={1.75} />
      </button>
    </header>
  )
}
