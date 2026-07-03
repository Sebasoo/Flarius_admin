export type PaymentCategory = 'payroll' | 'contractors' | 'bonus' | 'reimbursement' | 'other'

export const PAYMENT_CATEGORIES: { id: PaymentCategory; label: string }[] = [
  { id: 'payroll', label: 'Payroll' },
  { id: 'contractors', label: 'Contractors' },
  { id: 'bonus', label: 'Bonus' },
  { id: 'reimbursement', label: 'Reimbursement' },
  { id: 'other', label: 'Other' },
]

const CATEGORY_STYLES: Record<PaymentCategory, string> = {
  payroll: 'bg-[#ebf3ff] text-[#2563eb]',
  contractors: 'bg-[#fff4e6] text-[#c2410c]',
  bonus: 'bg-[#f3ebff] text-[#7c3aed]',
  reimbursement: 'bg-[#e8fff3] text-[#059669]',
  other: 'bg-bg-primary text-text-secondary',
}

export function getCategoryLabel(category: PaymentCategory) {
  return PAYMENT_CATEGORIES.find((c) => c.id === category)?.label ?? 'Other'
}

export function getCategoryStyle(category: PaymentCategory) {
  return CATEGORY_STYLES[category]
}

export function inferCategoryFromText(text: string): PaymentCategory {
  const lower = text.toLowerCase()
  if (lower.includes('payroll')) return 'payroll'
  if (lower.includes('contractor')) return 'contractors'
  if (lower.includes('bonus')) return 'bonus'
  if (lower.includes('reimburs') || lower.includes('expense')) return 'reimbursement'
  return 'other'
}
