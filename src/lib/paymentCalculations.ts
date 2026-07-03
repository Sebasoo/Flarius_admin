import type { Beneficiary, ChargeType, DeliveryMethod } from '../components/payment/types'
import { deliveryMethods } from '../components/payment/types'

const RECEIVING_FEE_RATE = 0.01
const MIN_RECEIVING_FEE = 1

export interface PaymentCalculationInput {
  sendAmount: number
  exchangeRate: number
  deliveryMethod: DeliveryMethod
  chargeType: ChargeType
}

export interface PaymentCalculation {
  paymentAmount: number
  transferFee: number
  receivingFee: number
  totalToPay: number
  recipientReceives: number
}

export function calculatePayment(input: PaymentCalculationInput): PaymentCalculation {
  const { sendAmount, exchangeRate, deliveryMethod, chargeType } = input
  const transferFee = deliveryMethods[deliveryMethod].fee
  const receivingFee = Math.max(sendAmount * RECEIVING_FEE_RATE, MIN_RECEIVING_FEE)
  const grossReceive = sendAmount * exchangeRate

  switch (chargeType) {
    case 'you_pay':
      return {
        paymentAmount: sendAmount,
        transferFee,
        receivingFee,
        totalToPay: sendAmount + transferFee + receivingFee,
        recipientReceives: grossReceive,
      }
    case 'shared':
      return {
        paymentAmount: sendAmount,
        transferFee,
        receivingFee,
        totalToPay: sendAmount + transferFee,
        recipientReceives: grossReceive - receivingFee * exchangeRate,
      }
    case 'recipient_pays':
      return {
        paymentAmount: sendAmount,
        transferFee,
        receivingFee,
        totalToPay: sendAmount,
        recipientReceives: (sendAmount - transferFee) * exchangeRate - receivingFee * exchangeRate,
      }
  }
}

import type { PaymentCategory } from './paymentCategories'

export interface PaymentRecord {
  id: string
  reference: string
  createdAt: string
  category: PaymentCategory
  beneficiary: Beneficiary
  sendAmount: number
  sendCurrency: string
  receiveAmount: number
  receiveCurrency: string
  deliveryMethod: DeliveryMethod
  chargeType: ChargeType
  note: string
  transferFee: number
  receivingFee: number
  totalPaid: number
  status: 'completed'
}

export const MIN_PAYMENT_USD = 10
export const MAX_PAYMENT_USD = 50000

export function validatePayment(params: {
  beneficiary: Beneficiary | null
  sendAmount: number
  balance: number
  totalToPay: number
  recipientReceives: number
}): string | null {
  if (!params.beneficiary) return 'Select a beneficiary to continue'
  if (!params.sendAmount || params.sendAmount <= 0) return 'Enter a payment amount'
  if (params.sendAmount < MIN_PAYMENT_USD) return `Minimum payment is $${MIN_PAYMENT_USD}`
  if (params.sendAmount > MAX_PAYMENT_USD) return `Maximum payment is $${MAX_PAYMENT_USD.toLocaleString()}`
  if (params.totalToPay > params.balance) return 'Insufficient company balance'
  if (params.recipientReceives <= 0) return 'Recipient amount is too low after fees'
  return null
}

export function createPaymentReference() {
  return `PAY-${Date.now().toString(36).toUpperCase()}`
}

export function createPaymentId() {
  return crypto.randomUUID()
}
