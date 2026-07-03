import { Loader2, Send } from 'lucide-react'
import { chargeTypes } from './types'
import { deliveryMethods, formatReceive, formatUsd, type Beneficiary, type ChargeType, type DeliveryMethod, type ReceiveCurrency } from './types'

interface PaymentSummaryProps {
  beneficiary: Beneficiary | null
  deliveryMethod: DeliveryMethod
  chargeType: ChargeType
  paymentAmount: number
  transferFee: number
  receivingFee: number
  totalToPay: number
  recipientAmount: number
  receiveCurrency: ReceiveCurrency
  canSubmit: boolean
  isSubmitting: boolean
  validationMessage: string | null
  onSubmit: () => void
}

export function PaymentSummary({
  beneficiary,
  deliveryMethod,
  chargeType,
  paymentAmount,
  transferFee,
  receivingFee,
  totalToPay,
  recipientAmount,
  receiveCurrency,
  canSubmit,
  isSubmitting,
  validationMessage,
  onSubmit,
}: PaymentSummaryProps) {
  return (
    <aside className="sticky top-8 w-full max-w-[375px] shrink-0 rounded-2xl border border-border-silent bg-bg-primary p-6">
      <h2 className="text-xl font-semibold leading-6 text-text-primary">Summary</h2>

      <dl className="mt-6 flex flex-col gap-2 text-base">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-text-secondary">To</dt>
          <dd
            className={`max-w-[180px] truncate font-semibold ${
              beneficiary ? 'text-text-primary' : 'text-text-tertiary'
            }`}
          >
            {beneficiary?.name ?? 'Not selected'}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-text-secondary">Method</dt>
          <dd className="text-right text-sm font-semibold text-text-primary">
            {deliveryMethods[deliveryMethod].label}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-text-secondary">Charges</dt>
          <dd className="text-right text-sm font-semibold text-text-primary">
            {chargeTypes[chargeType].label}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-text-secondary">Payment amount</dt>
          <dd className="font-semibold text-text-primary">{formatUsd(paymentAmount)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-text-secondary">Transfer fee</dt>
          <dd className="font-semibold text-text-primary">{formatUsd(transferFee)}</dd>
        </div>
        {chargeType === 'you_pay' && receivingFee > 0 && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-text-secondary">Receiving fee</dt>
            <dd className="font-semibold text-text-primary">{formatUsd(receivingFee)}</dd>
          </div>
        )}
      </dl>

      <hr className="my-6 border-border-silent" />

      <dl className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-base text-text-primary">Total to pay</dt>
          <dd className="text-2xl font-semibold leading-8 text-text-primary">
            {formatUsd(totalToPay)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-base text-text-primary">Recipient receives</dt>
          <dd className="text-base font-semibold text-text-primary">
            {formatReceive(recipientAmount, receiveCurrency)}
          </dd>
        </div>
      </dl>

      {validationMessage && !canSubmit && (
        <p className="mt-4 rounded-lg bg-danger-bg px-3 py-2 text-sm leading-5 text-danger">
          {validationMessage}
        </p>
      )}

      <button
        type="button"
        disabled={!canSubmit || isSubmitting}
        onClick={onSubmit}
        className={`mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-base font-medium leading-5 transition-all ${
          canSubmit && !isSubmitting
            ? 'bg-accent-purple text-white hover:bg-accent-purple/90 active:scale-[0.98]'
            : 'cursor-not-allowed bg-[#dadae5] text-text-secondary'
        }`}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-5 animate-spin" />
            Processing…
          </>
        ) : (
          <>
            <Send className="size-5" strokeWidth={1.75} />
            Send payment
          </>
        )}
      </button>
    </aside>
  )
}
