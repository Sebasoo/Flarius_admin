import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { BeneficiarySection } from '../components/payment/BeneficiarySection'
import { ChargesSection, DeliveryMethodSection } from '../components/payment/OptionsSections'
import { PaymentSuccessModal } from '../components/payment/PaymentSuccessModal'
import { PaymentSummary } from '../components/payment/PaymentSummary'
import { TransferSection } from '../components/payment/TransferSection'
import { usePayments } from '../context/PaymentContext'
import {
  calculatePayment,
  createPaymentId,
  createPaymentReference,
  validatePayment,
} from '../lib/paymentCalculations'
import {
  formatBalance,
  getExchangeRate,
  parseAmount,
  sanitizeAmountInput,
  type Beneficiary,
  type BeneficiaryTab,
  type ChargeType,
  type DeliveryMethod,
  type ReceiveCurrency,
  type SendCurrency,
} from '../components/payment/types'
import type { PaymentCategory } from '../lib/paymentCategories'

const EMPTY_FORM = {
  sendAmount: '',
  receiveAmount: '',
  note: '',
  category: 'other' as PaymentCategory,
  sendCurrency: 'USD' as SendCurrency,
  receiveCurrency: 'INR' as ReceiveCurrency,
  deliveryMethod: 'local' as DeliveryMethod,
  chargeType: 'shared' as ChargeType,
}

export function ManualPayment() {
  const navigate = useNavigate()
  const { balance, beneficiaries, addBeneficiary, submitPayment } = usePayments()

  const [beneficiaryTab, setBeneficiaryTab] = useState<BeneficiaryTab>('saved')
  const [search, setSearch] = useState('')
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null)
  const [sendAmount, setSendAmount] = useState(EMPTY_FORM.sendAmount)
  const [receiveAmount, setReceiveAmount] = useState(EMPTY_FORM.receiveAmount)
  const [sendCurrency, setSendCurrency] = useState<SendCurrency>(EMPTY_FORM.sendCurrency)
  const [receiveCurrency, setReceiveCurrency] = useState<ReceiveCurrency>(EMPTY_FORM.receiveCurrency)
  const [note, setNote] = useState(EMPTY_FORM.note)
  const [category, setCategory] = useState<PaymentCategory>(EMPTY_FORM.category)
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(EMPTY_FORM.deliveryMethod)
  const [chargeType, setChargeType] = useState<ChargeType>(EMPTY_FORM.chargeType)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState<{
    reference: string
    beneficiaryName: string
    totalPaid: number
    recipientAmount: number
  } | null>(null)
  const [touched, setTouched] = useState(false)

  const exchangeRate = getExchangeRate(sendCurrency, receiveCurrency)
  const paymentAmount = parseAmount(sendAmount)

  const calculation = useMemo(
    () =>
      calculatePayment({
        sendAmount: paymentAmount,
        exchangeRate,
        deliveryMethod,
        chargeType,
      }),
    [paymentAmount, exchangeRate, deliveryMethod, chargeType],
  )

  const validationMessage = validatePayment({
    beneficiary: selectedBeneficiary,
    sendAmount: paymentAmount,
    balance,
    totalToPay: calculation.totalToPay,
    recipientReceives: calculation.recipientReceives,
  })

  const canSubmit = !validationMessage && paymentAmount > 0 && !isSubmitting

  const syncReceive = (send: string, sendCur: SendCurrency, receiveCur: ReceiveCurrency) => {
    const parsed = parseAmount(send)
    if (parsed > 0) {
      setReceiveAmount((parsed * getExchangeRate(sendCur, receiveCur)).toFixed(2))
    } else {
      setReceiveAmount('')
    }
  }

  const syncSend = (receive: string, sendCur: SendCurrency, receiveCur: ReceiveCurrency) => {
    const parsed = parseAmount(receive)
    const rate = getExchangeRate(sendCur, receiveCur)
    if (parsed > 0) {
      setSendAmount((parsed / rate).toFixed(2))
    } else {
      setSendAmount('')
    }
  }

  const handleSendChange = (value: string) => {
    const sanitized = sanitizeAmountInput(value)
    setSendAmount(sanitized)
    syncReceive(sanitized, sendCurrency, receiveCurrency)
    setTouched(true)
  }

  const handleReceiveChange = (value: string) => {
    const sanitized = sanitizeAmountInput(value)
    setReceiveAmount(sanitized)
    syncSend(sanitized, sendCurrency, receiveCurrency)
    setTouched(true)
  }

  const handleSendCurrencyChange = (currency: SendCurrency) => {
    setSendCurrency(currency)
    syncReceive(sendAmount, currency, receiveCurrency)
  }

  const handleReceiveCurrencyChange = (currency: ReceiveCurrency) => {
    setReceiveCurrency(currency)
    syncReceive(sendAmount, sendCurrency, currency)
  }

  const handleSelectBeneficiary = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary((prev) => (prev?.id === beneficiary.id ? null : beneficiary))
    setTouched(true)
  }

  const handleCreateBeneficiary = (data: { name: string; iban: string; email?: string }) => {
    const created = addBeneficiary(data)
    setSelectedBeneficiary(created)
    setBeneficiaryTab('saved')
    setSearch('')
    setTouched(true)
  }

  const resetForm = () => {
    setSelectedBeneficiary(null)
    setSendAmount(EMPTY_FORM.sendAmount)
    setReceiveAmount(EMPTY_FORM.receiveAmount)
    setSendCurrency(EMPTY_FORM.sendCurrency)
    setReceiveCurrency(EMPTY_FORM.receiveCurrency)
    setNote(EMPTY_FORM.note)
    setCategory(EMPTY_FORM.category)
    setDeliveryMethod(EMPTY_FORM.deliveryMethod)
    setChargeType(EMPTY_FORM.chargeType)
    setSearch('')
    setTouched(false)
  }

  const handleSubmit = async () => {
    if (!canSubmit || !selectedBeneficiary) return
    setIsSubmitting(true)

    await new Promise((r) => setTimeout(r, 1600))

    const reference = createPaymentReference()
    const payment = {
      id: createPaymentId(),
      reference,
      createdAt: new Date().toISOString(),
      category,
      beneficiary: selectedBeneficiary,
      sendAmount: paymentAmount,
      sendCurrency,
      receiveAmount: calculation.recipientReceives,
      receiveCurrency,
      deliveryMethod,
      chargeType,
      note,
      transferFee: calculation.transferFee,
      receivingFee: calculation.receivingFee,
      totalPaid: calculation.totalToPay,
      status: 'completed' as const,
    }

    submitPayment(payment)
    setIsSubmitting(false)
    setSuccess({
      reference,
      beneficiaryName: selectedBeneficiary.name,
      totalPaid: calculation.totalToPay,
      recipientAmount: calculation.recipientReceives,
    })
  }

  const showValidation = touched || paymentAmount > 0

  const amountFieldError =
    showValidation && paymentAmount > 0 && validationMessage
      ? validationMessage.includes('payment') ||
        validationMessage.includes('Minimum') ||
        validationMessage.includes('Maximum') ||
        validationMessage.includes('balance') ||
        validationMessage.includes('Recipient')
        ? validationMessage
        : undefined
      : undefined

  return (
    <>
      <div className="flex w-full flex-col gap-10">
        <Link
          to="/payments"
          className="inline-flex w-fit items-center gap-2 text-base font-medium leading-5 text-accent-purple transition-colors hover:text-accent-purple/80"
        >
          <ArrowLeft className="size-5" strokeWidth={1.75} />
          Payment history
        </Link>

        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold leading-8 text-text-primary">
                New manual payment
              </h1>
              <p className="text-sm leading-5 text-text-secondary">
                Fill out the recipient and transfer details to make a payment
              </p>
            </div>
            <p className="text-sm text-text-secondary">
              Available balance:{' '}
              <span className="font-semibold text-text-primary">{formatBalance(balance)}</span>
            </p>
          </div>

          <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
              <BeneficiarySection
                beneficiaries={beneficiaries}
                tab={beneficiaryTab}
                onTabChange={setBeneficiaryTab}
                search={search}
                onSearchChange={setSearch}
                selectedId={selectedBeneficiary?.id ?? null}
                onSelect={handleSelectBeneficiary}
                onCreate={handleCreateBeneficiary}
              />

              <TransferSection
                sendAmount={sendAmount}
                receiveAmount={receiveAmount}
                sendCurrency={sendCurrency}
                receiveCurrency={receiveCurrency}
                note={note}
                category={category}
                amountError={amountFieldError}
                onSendChange={handleSendChange}
                onReceiveChange={handleReceiveChange}
                onSendCurrencyChange={handleSendCurrencyChange}
                onReceiveCurrencyChange={handleReceiveCurrencyChange}
                onNoteChange={setNote}
                onCategoryChange={setCategory}
              />

              <DeliveryMethodSection value={deliveryMethod} onChange={setDeliveryMethod} />

              <ChargesSection value={chargeType} onChange={setChargeType} />
            </div>

            <PaymentSummary
              beneficiary={selectedBeneficiary}
              deliveryMethod={deliveryMethod}
              chargeType={chargeType}
              paymentAmount={calculation.paymentAmount}
              transferFee={calculation.transferFee}
              receivingFee={calculation.receivingFee}
              totalToPay={calculation.totalToPay}
              recipientAmount={calculation.recipientReceives}
              receiveCurrency={receiveCurrency}
              canSubmit={canSubmit}
              isSubmitting={isSubmitting}
              validationMessage={showValidation ? validationMessage : null}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>

      {success && (
        <PaymentSuccessModal
          reference={success.reference}
          beneficiaryName={success.beneficiaryName}
          totalPaid={success.totalPaid}
          recipientAmount={success.recipientAmount}
          receiveCurrency={receiveCurrency}
          onClose={() => {
            setSuccess(null)
            resetForm()
          }}
          onViewHistory={() => {
            setSuccess(null)
            navigate('/payments')
          }}
        />
      )}
    </>
  )
}
