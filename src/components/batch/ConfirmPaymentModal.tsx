import { X } from 'lucide-react'

interface ConfirmPaymentModalProps {
  onCancel: () => void
  onConfirm: () => void
  isSubmitting?: boolean
}

export function ConfirmPaymentModal({
  onCancel,
  onConfirm,
  isSubmitting = false,
}: ConfirmPaymentModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-[466px] rounded-2xl border border-border-silent bg-white p-8 shadow-xl"
      >
        <button
          type="button"
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-lg p-1 text-text-tertiary hover:bg-bg-primary hover:text-text-primary"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>

        <h2 className="text-2xl font-semibold leading-8 text-text-primary">Confirm payment</h2>
        <p className="mt-3 text-base leading-5 text-text-secondary">
          Make sure all information is correct
        </p>

        <div className="mt-8 flex justify-end gap-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl border-2 border-[#985798] bg-[#ffefff] px-4 py-2.5 text-base font-medium text-text-primary hover:bg-[#ffefff]/80"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="rounded-xl bg-[#fe91fe] px-4 py-2.5 text-base font-medium text-text-primary hover:bg-[#fe91fe]/90 disabled:opacity-60"
          >
            {isSubmitting ? 'Sending…' : 'Confirm & Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
