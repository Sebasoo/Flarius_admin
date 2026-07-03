import { Globe } from 'lucide-react'
import { CurrencyInput } from './CurrencyInput'
import { SectionCard } from './SectionCard'
import {
  getExchangeRate,
  RECEIVE_CURRENCIES,
  SEND_CURRENCIES,
  type ReceiveCurrency,
  type SendCurrency,
} from './types'
import { PAYMENT_CATEGORIES, type PaymentCategory } from '../../lib/paymentCategories'

interface TransferSectionProps {
  sendAmount: string
  receiveAmount: string
  sendCurrency: SendCurrency
  receiveCurrency: ReceiveCurrency
  note: string
  category: PaymentCategory
  amountError?: string
  onSendChange: (value: string) => void
  onReceiveChange: (value: string) => void
  onSendCurrencyChange: (currency: SendCurrency) => void
  onReceiveCurrencyChange: (currency: ReceiveCurrency) => void
  onNoteChange: (value: string) => void
  onCategoryChange: (value: PaymentCategory) => void
}

export function TransferSection({
  sendAmount,
  receiveAmount,
  sendCurrency,
  receiveCurrency,
  note,
  category,
  amountError,
  onSendChange,
  onReceiveChange,
  onSendCurrencyChange,
  onReceiveCurrencyChange,
  onNoteChange,
  onCategoryChange,
}: TransferSectionProps) {
  const rate = getExchangeRate(sendCurrency, receiveCurrency)

  return (
    <SectionCard title="Transfer">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-5">
          <CurrencyInput
            label="You send"
            value={sendAmount}
            onChange={onSendChange}
            currency={sendCurrency}
            currencies={SEND_CURRENCIES}
            onCurrencyChange={onSendCurrencyChange}
            error={amountError}
          />

          <div className="flex items-center gap-2 rounded-lg bg-bg-primary px-4 py-3">
            <Globe className="size-5 shrink-0 text-text-secondary" strokeWidth={1.75} />
            <p className="text-base leading-5 text-text-secondary">
              1 {sendCurrency} ={' '}
              <span className="text-text-primary">
                {rate.toLocaleString('en-US', { maximumFractionDigits: 2 })} {receiveCurrency}
              </span>
            </p>
          </div>

          <CurrencyInput
            label="Recipient gets"
            value={receiveAmount}
            onChange={onReceiveChange}
            currency={receiveCurrency}
            currencies={RECEIVE_CURRENCIES}
            onCurrencyChange={onReceiveCurrencyChange}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-base leading-5 text-[#1e1e1e]">Category</label>
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as PaymentCategory)}
            className="h-11 rounded-lg border-2 border-border-silent bg-white px-4 text-base text-text-primary outline-none focus:border-accent-purple"
          >
            {PAYMENT_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-base leading-5 text-[#1e1e1e]">Note</label>
          <textarea
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            rows={3}
            maxLength={200}
            placeholder="Payment reference or message for the recipient"
            className="min-h-[72px] resize-none rounded-lg border-2 border-border-silent px-4 py-3 text-base leading-5 text-text-primary outline-none placeholder:text-text-tertiary focus:border-accent-purple"
          />
          <p className="text-right text-xs text-text-tertiary">{note.length}/200</p>
        </div>
      </div>
    </SectionCard>
  )
}
