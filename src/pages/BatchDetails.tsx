import { useMemo, useState } from 'react'
import { ArrowLeft, Copy, Download, Check } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { usePayments } from '../context/PaymentContext'
import { downloadCsv, type BatchRow } from '../lib/batchPayment'
import { formatBalance } from '../components/payment/types'
import {
  getCategoryLabel,
  getCategoryStyle,
  inferCategoryFromText,
} from '../lib/paymentCategories'

type SortKey = 'name' | 'amount'

function formatDetailDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className="ml-2 inline-flex text-text-tertiary hover:text-accent-purple"
      aria-label="Copy account number"
    >
      {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
    </button>
  )
}

export function BatchDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getBatchById } = usePayments()
  const batch = id ? getBatchById(id) : undefined

  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortAsc, setSortAsc] = useState(true)

  const sortedItems = useMemo(() => {
    if (!batch) return []
    const items = [...batch.items]
    items.sort((a, b) => {
      const cmp =
        sortKey === 'amount' ? a.amount - b.amount : a.name.localeCompare(b.name)
      return sortAsc ? cmp : -cmp
    })
    return items
  }, [batch, sortKey, sortAsc])

  if (!batch) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-text-secondary">Batch not found</p>
        <Link to="/payments" className="text-accent-purple hover:underline">
          Back to payment history
        </Link>
      </div>
    )
  }

  const exportCsv = () => {
    const header = 'name,account,amount,team,status'
    const rows = batch.items.map(
      (item: BatchRow) =>
        `${item.name},${item.account},${item.amount},${item.team},${item.status}`,
    )
    downloadCsv(`${batch.reference}-export.csv`, [header, ...rows].join('\n'))
  }

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v)
    else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  const category = batch.category ?? inferCategoryFromText(batch.title)

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Link
            to="/payments"
            className="inline-flex w-fit items-center gap-1 text-base font-medium text-[#985798]"
          >
            <ArrowLeft className="size-5" />
            Payment history
          </Link>
          <div>
            <h1 className="text-2xl font-semibold leading-8 text-text-primary">
              {batch.reference}
            </h1>
            <p className="mt-1 text-base text-text-secondary">{batch.title}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-[#985798] bg-[#ffefff] px-4 py-2.5 text-base font-medium text-text-primary"
        >
          <Download className="size-5" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-lg border border-border-silent bg-white p-4">
          <p className="text-sm text-text-secondary">Date</p>
          <p className="mt-2 text-xl font-semibold text-text-primary">
            {formatDetailDate(batch.createdAt)}
          </p>
        </div>
        <div className="rounded-lg border border-border-silent bg-white p-4">
          <p className="text-sm text-text-secondary">Category</p>
          <span
            className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-sm font-medium ${getCategoryStyle(category)}`}
          >
            {getCategoryLabel(category)}
          </span>
        </div>
        <div className="rounded-lg border border-border-silent bg-white p-4">
          <p className="text-sm text-text-secondary">Total</p>
          <p className="mt-2 text-xl font-semibold text-text-primary">
            {formatBalance(batch.total)}
          </p>
        </div>
        <div className="rounded-lg border border-border-silent bg-white p-4">
          <p className="text-sm text-text-secondary">Recipients</p>
          <p className="mt-2 text-xl font-semibold text-text-primary">{batch.recipientCount}</p>
        </div>
        <div className="rounded-lg border border-border-silent bg-white p-4">
          <p className="text-sm text-text-secondary">Status</p>
          <span className="mt-2 inline-flex rounded-full bg-success-bg px-2.5 py-0.5 text-xs font-medium text-success">
            Completed
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border-silent">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="border-b border-border-silent bg-white">
              <tr>
                <th className="px-3 py-2 text-left">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="font-normal text-text-secondary hover:text-text-primary"
                  >
                    Employee name {sortKey === 'name' ? (sortAsc ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th className="px-3 py-2 text-left font-normal text-text-secondary">
                  Account number
                </th>
                <th className="px-3 py-2 text-left">
                  <button
                    type="button"
                    onClick={() => toggleSort('amount')}
                    className="font-normal text-text-secondary hover:text-text-primary"
                  >
                    Amount {sortKey === 'amount' ? (sortAsc ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th className="px-3 py-2 text-left font-normal text-text-secondary">Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedItems.map((item) => (
                <tr key={item.id} className="border-b border-border-silent last:border-0">
                  <td className="px-3 py-2 text-text-primary">{item.name}</td>
                  <td className="px-3 py-2 font-mono text-text-secondary">
                    <span className="inline-flex items-center">
                      {item.account}
                      <CopyButton value={item.account} />
                    </span>
                  </td>
                  <td className="px-3 py-2 font-medium text-text-primary">
                    {formatBalance(item.amount)}
                  </td>
                  <td className="px-3 py-2">
                    <span className="inline-flex rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success">
                      Sent
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate('/payments/batch/new')}
        className="w-fit text-sm font-medium text-accent-purple hover:underline"
      >
        Create another batch payment
      </button>
    </div>
  )
}
