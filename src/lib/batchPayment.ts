import type { PaymentCategory } from './paymentCategories'

export interface BatchRow {
  id: string
  name: string
  account: string
  amount: number
  team: string
  status: 'sent' | 'pending'
}

export interface BatchPayment {
  id: string
  reference: string
  title: string
  category: PaymentCategory
  createdAt: string
  total: number
  recipientCount: number
  status: 'completed' | 'processing'
  fileName: string
  items: BatchRow[]
}

const TEAMS = ['Brigade 1', 'Brigade 2', 'Team Nice', 'Brigade 3', 'Brigade 4MP']

export const SAMPLE_BATCH_ROWS: Omit<BatchRow, 'id' | 'status'>[] = [
  { name: 'Peter Nombs', account: '94839023904954', amount: 4200, team: 'Brigade 1' },
  { name: 'Sophie Lin', account: '83749560956723', amount: 5100, team: 'Team Nice' },
  { name: 'Marcus Jett', account: '75648475847512', amount: 4600, team: 'Brigade 2' },
  { name: 'Tina Wu', account: '56488472847291', amount: 3500, team: 'Brigade 3' },
  { name: 'Derek Fox', account: '98761234123456', amount: 4100, team: 'Brigade 4MP' },
  { name: 'Xander Kale', account: '65748392038405', amount: 4800, team: 'Brigade 1' },
  { name: 'Lara Cline', account: '38475623894755', amount: 5200, team: 'Team Nice' },
  { name: 'Ethan Rowe', account: '29384756473829', amount: 3900, team: 'Brigade 2' },
  { name: 'Maya Tran', account: '91827364501928', amount: 5400, team: 'Brigade 3' },
  { name: 'Nina Ortiz', account: '56473829105647', amount: 4700, team: 'Brigade 4MP' },
  { name: 'Owen Hale', account: '83746293849567', amount: 5400, team: 'Brigade 1' },
]

function createBatchItems(
  rows: Omit<BatchRow, 'id' | 'status'>[],
  status: BatchRow['status'] = 'sent',
): BatchRow[] {
  return rows.map((row) => ({
    ...row,
    id: crypto.randomUUID(),
    status,
  }))
}

function batchTotal(rows: { amount: number }[]) {
  return rows.reduce((sum, row) => sum + row.amount, 0)
}

export const INITIAL_BATCH_PAYMENTS: BatchPayment[] = [
  {
    id: 'batch-025',
    reference: 'PR-025',
    title: 'Full payroll, May',
    category: 'payroll',
    createdAt: '2026-05-16T10:30:00.000Z',
    total: 52900,
    recipientCount: 25,
    status: 'completed',
    fileName: 'payroll-may.csv',
    items: createBatchItems([
      ...SAMPLE_BATCH_ROWS,
      ...Array.from({ length: 14 }, (_, i) => ({
        name: `Employee ${i + 12}`,
        account: `${94830000000000 + i}`,
        amount: 3200 + (i % 5) * 150,
        team: TEAMS[i % TEAMS.length]!,
      })),
    ]),
  },
  {
    id: 'batch-024',
    reference: 'PR-024',
    title: 'Contractors, May',
    category: 'contractors',
    createdAt: '2026-05-02T14:15:00.000Z',
    total: 18450,
    recipientCount: 8,
    status: 'completed',
    fileName: 'contractors-may.csv',
    items: createBatchItems(SAMPLE_BATCH_ROWS.slice(0, 8)),
  },
  {
    id: 'batch-023',
    reference: 'PR-023',
    title: 'Full payroll, April',
    category: 'payroll',
    createdAt: '2026-04-16T09:00:00.000Z',
    total: 51200,
    recipientCount: 24,
    status: 'completed',
    fileName: 'payroll-april.csv',
    items: createBatchItems(SAMPLE_BATCH_ROWS),
  },
]

export function createBatchReference() {
  const num = Math.floor(20 + Math.random() * 80)
  return `PR-${String(num).padStart(3, '0')}`
}

export function maskAccount(account: string) {
  const digits = account.replace(/\D/g, '')
  if (digits.length <= 8) return digits
  return `${digits.slice(0, 4)}••••${digits.slice(-4)}`
}

export function generateTemplateCsv() {
  const header = 'name,account,amount,team'
  const rows = SAMPLE_BATCH_ROWS.map(
    (r) => `${r.name},${r.account},${r.amount},${r.team}`,
  )
  return [header, ...rows].join('\n')
}

export function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function parseBatchFile(content: string): {
  rows: Omit<BatchRow, 'id' | 'status'>[]
  errors: string[]
} {
  const lines = content
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    return { rows: [], errors: ['File is empty'] }
  }

  const errors: string[] = []
  const rows: Omit<BatchRow, 'id' | 'status'>[] = []
  let startIndex = 0

  const first = lines[0]!.toLowerCase()
  if (first.includes('name') && first.includes('account')) {
    startIndex = 1
  }

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i]!
    const parts = line.split(',').map((p) => p.trim())
    if (parts.length < 3) {
      errors.push(`Line ${i + 1}: expected at least 3 columns`)
      continue
    }

    const [name, account, amountStr, team] = parts
    const amount = parseFloat(amountStr!.replace(/[^\d.]/g, ''))

    if (!name) {
      errors.push(`Line ${i + 1}: missing recipient name`)
      continue
    }
    if (!account) {
      errors.push(`Line ${i + 1}: missing account`)
      continue
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      errors.push(`Line ${i + 1}: invalid amount`)
      continue
    }

    rows.push({
      name,
      account: account.replace(/\s/g, ''),
      amount,
      team: team || TEAMS[i % TEAMS.length]!,
    })
  }

  return { rows, errors }
}

export function rowsToBatchItems(rows: Omit<BatchRow, 'id' | 'status'>[]): BatchRow[] {
  return createBatchItems(rows, 'pending')
}

export function computeBatchTotal(rows: { amount: number }[]) {
  return batchTotal(rows)
}
