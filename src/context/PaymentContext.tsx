import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { BatchPayment } from '../lib/batchPayment'
import { INITIAL_BATCH_PAYMENTS } from '../lib/batchPayment'
import type { PaymentRecord } from '../lib/paymentCalculations'
import { INITIAL_BENEFICIARIES, type Beneficiary } from '../components/payment/types'

const STORAGE_KEYS = {
  beneficiaries: 'flarius_beneficiaries',
  payments: 'flarius_payments',
  batchPayments: 'flarius_batch_payments',
  balance: 'flarius_balance',
} as const

const INITIAL_BALANCE = 127737

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

interface PaymentContextValue {
  balance: number
  beneficiaries: Beneficiary[]
  payments: PaymentRecord[]
  batchPayments: BatchPayment[]
  addBeneficiary: (data: Omit<Beneficiary, 'id' | 'createdAt'>) => Beneficiary
  submitPayment: (payment: PaymentRecord) => void
  submitBatchPayment: (batch: BatchPayment) => void
  getBatchById: (id: string) => BatchPayment | undefined
}

const PaymentContext = createContext<PaymentContextValue | null>(null)

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(() => loadJson(STORAGE_KEYS.balance, INITIAL_BALANCE))
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(() =>
    loadJson(STORAGE_KEYS.beneficiaries, INITIAL_BENEFICIARIES),
  )
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    loadJson(STORAGE_KEYS.payments, []),
  )
  const [batchPayments, setBatchPayments] = useState<BatchPayment[]>(() =>
    loadJson(STORAGE_KEYS.batchPayments, INITIAL_BATCH_PAYMENTS),
  )

  const addBeneficiary = useCallback((data: Omit<Beneficiary, 'id' | 'createdAt'>) => {
    const beneficiary: Beneficiary = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    setBeneficiaries((prev) => {
      const next = [beneficiary, ...prev]
      localStorage.setItem(STORAGE_KEYS.beneficiaries, JSON.stringify(next))
      return next
    })
    return beneficiary
  }, [])

  const submitPayment = useCallback((payment: PaymentRecord) => {
    setPayments((prev) => {
      const next = [payment, ...prev]
      localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(next))
      return next
    })
    setBalance((prev) => {
      const next = Math.max(0, prev - payment.totalPaid)
      localStorage.setItem(STORAGE_KEYS.balance, JSON.stringify(next))
      return next
    })
  }, [])

  const submitBatchPayment = useCallback((batch: BatchPayment) => {
    setBatchPayments((prev) => {
      const next = [batch, ...prev]
      localStorage.setItem(STORAGE_KEYS.batchPayments, JSON.stringify(next))
      return next
    })
    setBalance((prev) => {
      const next = Math.max(0, prev - batch.total)
      localStorage.setItem(STORAGE_KEYS.balance, JSON.stringify(next))
      return next
    })
  }, [])

  const getBatchById = useCallback(
    (id: string) => batchPayments.find((b) => b.id === id),
    [batchPayments],
  )

  const value = useMemo(
    () => ({
      balance,
      beneficiaries,
      payments,
      batchPayments,
      addBeneficiary,
      submitPayment,
      submitBatchPayment,
      getBatchById,
    }),
    [
      balance,
      beneficiaries,
      payments,
      batchPayments,
      addBeneficiary,
      submitPayment,
      submitBatchPayment,
      getBatchById,
    ],
  )

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
}

export function usePayments() {
  const ctx = useContext(PaymentContext)
  if (!ctx) throw new Error('usePayments must be used within PaymentProvider')
  return ctx
}
