export interface Beneficiary {
  id: string
  name: string
  iban: string
  email?: string
  createdAt?: string
}

export type BeneficiaryTab = 'saved' | 'new'
export type DeliveryMethod = 'local' | 'wire' | 'instant'
export type ChargeType = 'shared' | 'you_pay' | 'recipient_pays'

export type SendCurrency = 'USD' | 'EUR'
export type ReceiveCurrency = 'INR' | 'PHP' | 'IDR' | 'MYR'

export const SEND_CURRENCIES: SendCurrency[] = ['USD', 'EUR']
export const RECEIVE_CURRENCIES: ReceiveCurrency[] = ['INR', 'PHP', 'IDR', 'MYR']

/** Rate: 1 sendCurrency = X receiveCurrency */
export const EXCHANGE_RATES: Record<SendCurrency, Record<ReceiveCurrency, number>> = {
  USD: { INR: 94.5, PHP: 56.2, IDR: 15820, MYR: 4.72 },
  EUR: { INR: 102.8, PHP: 61.0, IDR: 17150, MYR: 5.11 },
}

export const deliveryMethods = {
  local: { label: 'Local bank transfer', description: 'Arrives in 1-2 business days', fee: 2.5 },
  wire: { label: 'International wire', description: 'Arrives same or next day', fee: 6 },
  instant: { label: 'Instant transfer', description: 'Arrives in minutes', fee: 14 },
} as const

export const chargeTypes = {
  shared: {
    label: 'Shared',
    description: 'You pay sending fees, recipient pays receiving fees',
  },
  you_pay: {
    label: 'You pay all',
    description: 'You cover all fees, recipient gets the full amount',
  },
  recipient_pays: {
    label: 'Recipient pays',
    description: 'All fees deducted from the transfer amount',
  },
} as const

export function getExchangeRate(send: SendCurrency, receive: ReceiveCurrency) {
  return EXCHANGE_RATES[send][receive]
}

export function formatUsd(amount: number) {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatBalance(amount: number) {
  const [whole, fraction = '00'] = amount.toFixed(2).split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `$${grouped}.${fraction}`
}

export function formatReceive(amount: number, currency: ReceiveCurrency) {
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const symbols: Record<ReceiveCurrency, string> = {
    INR: '₹',
    PHP: '₱',
    IDR: 'Rp',
    MYR: 'RM',
  }
  if (currency === 'INR') return `${formatted}${symbols[currency]}`
  return `${symbols[currency]}${formatted}`
}

export function parseAmount(value: string) {
  if (!value || value === '.') return 0
  const parsed = parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function sanitizeAmountInput(value: string) {
  const cleaned = value.replace(/[^\d.]/g, '')
  const parts = cleaned.split('.')
  if (parts.length <= 1) return cleaned
  return `${parts[0]}.${parts.slice(1).join('')}`
}

export const INITIAL_BENEFICIARIES: Beneficiary[] = [
  { id: 'b1', name: 'Angela Brown', iban: '83746293849567' },
  { id: 'b2', name: 'Christine Marble', iban: '65748392038405' },
  { id: 'b3', name: 'Angela Brown', iban: '29384756473829' },
  { id: 'b4', name: 'Christine Marble', iban: '38475623894755' },
  { id: 'b5', name: 'Raj Patel', iban: '91827364501928' },
  { id: 'b6', name: 'Maria Santos', iban: '56473829105647' },
]
