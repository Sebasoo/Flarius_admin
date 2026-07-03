import { CheckCircle2, X } from 'lucide-react'
import { formatReceive, formatUsd } from './types'
import type { ReceiveCurrency } from './types'

interface PaymentSuccessModalProps {
  reference: string
  beneficiaryName: string
  totalPaid: number
  recipientAmount: number
  receiveCurrency: ReceiveCurrency
  onClose: () => void
  onViewHistory: () => void
}

export function PaymentSuccessModal({
  reference,
  beneficiaryName,
  totalPaid,
  recipientAmount,
  receiveCurrency,
  onClose,
  onViewHistory,
}: PaymentSuccessModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-success-bg">
            <CheckCircle2 className="size-7 text-success" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-text-tertiary transition-colors hover:bg-bg-primary hover:text-text-primary"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <h2 className="mt-4 text-xl font-semibold text-text-primary">Payment sent</h2>
        <p className="mt-2 text-sm text-text-secondary">
          {formatUsd(totalPaid)} sent to <strong className="text-text-primary">{beneficiaryName}</strong>.
          The recipient will receive {formatReceive(recipientAmount, receiveCurrency)}.
        </p>

        <div className="mt-4 rounded-xl bg-bg-primary px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-text-tertiary">Reference</p>
          <p className="mt-1 font-mono text-sm font-semibold text-text-primary">{reference}</p>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-border-silent py-2.5 text-sm font-medium text-text-secondary hover:bg-bg-primary"
          >
            New payment
          </button>
          <button
            type="button"
            onClick={onViewHistory}
            className="flex-1 rounded-xl bg-accent-purple py-2.5 text-sm font-medium text-white hover:bg-accent-purple/90"
          >
            View history
          </button>
        </div>
      </div>
    </div>
  )
}
