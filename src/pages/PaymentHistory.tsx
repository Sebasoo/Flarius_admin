import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { List, Pencil, Plus, ChevronDown, Search, X } from 'lucide-react'
import { usePayments } from '../context/PaymentContext'
import { formatBalance, formatUsd } from '../components/payment/types'
import type { BatchPayment } from '../lib/batchPayment'
import type { PaymentRecord } from '../lib/paymentCalculations'
import {
  getCategoryLabel,
  getCategoryStyle,
  inferCategoryFromText,
  PAYMENT_CATEGORIES,
  type PaymentCategory,
} from '../lib/paymentCategories'

const PAGE_SIZE = 10

type HistoryEntry =
  | { kind: 'batch'; data: BatchPayment }
  | { kind: 'manual'; data: PaymentRecord }

type TypeFilter = 'all' | 'batch' | 'manual'
type StatusFilter = 'all' | 'completed' | 'processing'
type DateFilter = 'all' | '7d' | '30d' | '90d' | 'year'
type CategoryFilter = 'all' | PaymentCategory

interface Filters {
  search: string
  type: TypeFilter
  status: StatusFilter
  category: CategoryFilter
  date: DateFilter
}

const DEFAULT_FILTERS: Filters = {
  search: '',
  type: 'all',
  status: 'all',
  category: 'all',
  date: 'all',
}

function formatHistoryDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}

function resolveCategory(entry: HistoryEntry): PaymentCategory {
  if (entry.kind === 'batch') {
    return entry.data.category ?? inferCategoryFromText(entry.data.title)
  }
  return entry.data.category ?? 'other'
}

function resolveStatus(entry: HistoryEntry): string {
  return entry.kind === 'batch' ? entry.data.status : entry.data.status
}

function matchesDate(iso: string, dateFilter: DateFilter) {
  if (dateFilter === 'all') return true
  const date = new Date(iso)
  const now = new Date()
  const start = new Date(now)

  if (dateFilter === 'year') {
    start.setMonth(0, 1)
    start.setHours(0, 0, 0, 0)
    return date >= start
  }

  const days = dateFilter === '7d' ? 7 : dateFilter === '30d' ? 30 : 90
  start.setDate(now.getDate() - days)
  start.setHours(0, 0, 0, 0)
  return date >= start
}

function matchesSearch(entry: HistoryEntry, query: string) {
  if (!query) return true
  const q = query.toLowerCase()
  const category = getCategoryLabel(resolveCategory(entry)).toLowerCase()

  if (entry.kind === 'batch') {
    const b = entry.data
    return (
      b.reference.toLowerCase().includes(q) ||
      b.title.toLowerCase().includes(q) ||
      b.fileName.toLowerCase().includes(q) ||
      category.includes(q) ||
      'batch'.includes(q)
    )
  }

  const p = entry.data
  return (
    p.reference.toLowerCase().includes(q) ||
    p.beneficiary.name.toLowerCase().includes(q) ||
    p.note.toLowerCase().includes(q) ||
    category.includes(q) ||
    'manual'.includes(q)
  )
}

function hasActiveFilters(filters: Filters) {
  return (
    filters.search.trim() !== '' ||
    filters.type !== 'all' ||
    filters.status !== 'all' ||
    filters.category !== 'all' ||
    filters.date !== 'all'
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles =
    status === 'completed' || status === 'Completed'
      ? 'bg-success-bg text-success'
      : 'bg-ai-bg text-ai-text'

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles}`}>
      {status === 'completed' ? 'Completed' : status}
    </span>
  )
}

function CategoryBadge({ category }: { category: PaymentCategory }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryStyle(category)}`}
    >
      {getCategoryLabel(category)}
    </span>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-text-tertiary">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 min-w-[130px] rounded-lg border border-border-silent bg-white px-3 text-sm text-text-primary outline-none focus:border-accent-purple"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function PaymentHistory() {
  const navigate = useNavigate()
  const { payments, batchPayments } = usePayments()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const entries: HistoryEntry[] = useMemo(
    () =>
      [
        ...batchPayments.map((b) => ({ kind: 'batch' as const, data: b })),
        ...payments.map((p) => ({ kind: 'manual' as const, data: p })),
      ].sort(
        (a, b) => new Date(b.data.createdAt).getTime() - new Date(a.data.createdAt).getTime(),
      ),
    [batchPayments, payments],
  )

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (filters.type !== 'all' && entry.kind !== filters.type) return false
      if (filters.status !== 'all' && resolveStatus(entry) !== filters.status) return false
      if (filters.category !== 'all' && resolveCategory(entry) !== filters.category) return false
      if (!matchesDate(entry.data.createdAt, filters.date)) return false
      if (!matchesSearch(entry, filters.search.trim().toLowerCase())) return false
      return true
    })
  }, [entries, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const openEntry = (entry: HistoryEntry) => {
    if (entry.kind === 'batch') {
      navigate(`/payments/batch/${entry.data.id}`)
    }
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold leading-8 text-text-primary">Payment history</h1>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent-purple px-4 text-base font-medium text-white hover:bg-accent-purple/90"
          >
            <Plus className="size-4" />
            New payment
            <ChevronDown className={`size-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full z-20 mt-2 w-[188px] overflow-hidden rounded-xl border border-border-silent bg-white p-1 shadow-lg">
              <Link
                to="/payments/batch/new"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-4 py-3 text-base text-text-primary hover:bg-bg-primary"
              >
                <List className="size-5 text-text-secondary" />
                Batch payment
              </Link>
              <Link
                to="/payments/new"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-4 py-3 text-base text-text-primary hover:bg-bg-primary"
              >
                <Pencil className="size-5 text-text-secondary" />
                Manual payment
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border-silent bg-bg-primary/40 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <label className="relative min-w-[240px] flex-1">
            <span className="mb-1.5 block text-xs font-medium text-text-tertiary">Search</span>
            <Search className="pointer-events-none absolute bottom-2.5 left-3 size-4 text-text-tertiary" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Reference, description, category…"
              className="h-10 w-full rounded-lg border border-border-silent bg-white py-2 pl-9 pr-4 text-sm text-text-primary outline-none placeholder:text-text-tertiary focus:border-accent-purple"
            />
          </label>

          <FilterSelect
            label="Type"
            value={filters.type}
            onChange={(v) => updateFilter('type', v as TypeFilter)}
            options={[
              { value: 'all', label: 'All types' },
              { value: 'batch', label: 'Batch' },
              { value: 'manual', label: 'Manual' },
            ]}
          />

          <FilterSelect
            label="Status"
            value={filters.status}
            onChange={(v) => updateFilter('status', v as StatusFilter)}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'completed', label: 'Completed' },
              { value: 'processing', label: 'Processing' },
            ]}
          />

          <FilterSelect
            label="Category"
            value={filters.category}
            onChange={(v) => updateFilter('category', v as CategoryFilter)}
            options={[
              { value: 'all', label: 'All categories' },
              ...PAYMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label })),
            ]}
          />

          <FilterSelect
            label="Date"
            value={filters.date}
            onChange={(v) => updateFilter('date', v as DateFilter)}
            options={[
              { value: 'all', label: 'All time' },
              { value: '7d', label: 'Last 7 days' },
              { value: '30d', label: 'Last 30 days' },
              { value: '90d', label: 'Last 90 days' },
              { value: 'year', label: 'This year' },
            ]}
          />

          {hasActiveFilters(filters) && (
            <button
              type="button"
              onClick={() => {
                setFilters(DEFAULT_FILTERS)
                setPage(1)
              }}
              className="mb-0.5 inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[#985798] hover:bg-white"
            >
              <X className="size-4" />
              Clear filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {PAYMENT_CATEGORIES.map((cat) => {
            const count = entries.filter((e) => resolveCategory(e) === cat.id).length
            if (count === 0) return null
            const active = filters.category === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  updateFilter('category', active ? 'all' : cat.id)
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-accent-purple text-white'
                    : `${getCategoryStyle(cat.id)} hover:opacity-80`
                }`}
              >
                {cat.label}
                <span className={active ? 'text-white/80' : 'opacity-70'}>{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-silent py-16 text-center">
          <p className="text-base text-text-secondary">No payments found</p>
          <p className="mt-1 text-sm text-text-tertiary">
            {hasActiveFilters(filters)
              ? 'Try adjusting your filters or search query'
              : 'Upload a batch file or create a manual payment'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border-silent">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b border-border-silent bg-bg-primary">
                  <tr>
                    <th className="px-3 py-2 font-normal text-text-secondary">Date</th>
                    <th className="px-3 py-2 font-normal text-text-secondary">Reference</th>
                    <th className="px-3 py-2 font-normal text-text-secondary">Description</th>
                    <th className="px-3 py-2 font-normal text-text-secondary">Category</th>
                    <th className="px-3 py-2 font-normal text-text-secondary">Total</th>
                    <th className="px-3 py-2 font-normal text-text-secondary">Recipients</th>
                    <th className="px-3 py-2 font-normal text-text-secondary">Status</th>
                    <th className="px-3 py-2 font-normal text-text-secondary">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((entry) => {
                    const category = resolveCategory(entry)

                    if (entry.kind === 'batch') {
                      const batch = entry.data
                      return (
                        <tr
                          key={batch.id}
                          onClick={() => openEntry(entry)}
                          className="cursor-pointer border-b border-border-silent transition-colors last:border-0 hover:bg-bg-primary/50"
                        >
                          <td className="px-3 py-2 text-text-primary">
                            {formatHistoryDate(batch.createdAt)}
                          </td>
                          <td className="px-3 py-2 font-medium text-text-primary">
                            {batch.reference}
                          </td>
                          <td className="px-3 py-2 text-text-primary">{batch.title}</td>
                          <td className="px-3 py-2">
                            <CategoryBadge category={category} />
                          </td>
                          <td className="px-3 py-2 font-semibold text-text-primary">
                            {formatBalance(batch.total)}
                          </td>
                          <td className="px-3 py-2 text-text-primary">{batch.recipientCount}</td>
                          <td className="px-3 py-2">
                            <StatusBadge status={batch.status} />
                          </td>
                          <td className="px-3 py-2 text-text-secondary">Batch</td>
                        </tr>
                      )
                    }

                    const payment = entry.data
                    return (
                      <tr
                        key={payment.id}
                        className="border-b border-border-silent last:border-0 hover:bg-bg-primary/30"
                      >
                        <td className="px-3 py-2 text-text-primary">
                          {formatHistoryDate(payment.createdAt)}
                        </td>
                        <td className="px-3 py-2 font-mono text-xs text-text-primary">
                          {payment.reference}
                        </td>
                        <td className="px-3 py-2 text-text-primary">
                          Manual payment to {payment.beneficiary.name}
                        </td>
                        <td className="px-3 py-2">
                          <CategoryBadge category={category} />
                        </td>
                        <td className="px-3 py-2 font-semibold text-text-primary">
                          {formatUsd(payment.totalPaid)}
                        </td>
                        <td className="px-3 py-2 text-text-primary">1</td>
                        <td className="px-3 py-2">
                          <StatusBadge status="completed" />
                        </td>
                        <td className="px-3 py-2 text-text-secondary">Manual</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm text-text-secondary">
            <span>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
              {hasActiveFilters(filters) && entries.length !== filtered.length && (
                <span className="text-text-tertiary"> (filtered from {entries.length})</span>
              )}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-border-silent px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-border-silent px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
