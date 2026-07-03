import { useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Copy, ArrowUpDown } from 'lucide-react'
import { EMPLOYEES, type Employee } from '../lib/employees'

const PAGE_SIZE = 10

type SortKey = 'name' | 'team' | 'lastPayment'

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation()
        await navigator.clipboard.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className="text-text-tertiary hover:text-accent-purple"
      aria-label="Copy account number"
    >
      {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
    </button>
  )
}

function SortHeader({
  label,
  active,
  asc,
  onClick,
}: {
  label: string
  active: boolean
  asc: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 font-normal text-text-secondary hover:text-text-primary"
    >
      {label}
      <ArrowUpDown className={`size-4 ${active ? 'text-accent-purple' : 'opacity-50'}`} />
      {active && <span className="text-xs">{asc ? '↑' : '↓'}</span>}
    </button>
  )
}

export function Employees() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortAsc, setSortAsc] = useState(true)
  const [selected, setSelected] = useState<Employee | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = EMPLOYEES
    if (q) {
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.team.toLowerCase().includes(q) ||
          e.account.includes(q),
      )
    }
    return [...list].sort((a, b) => {
      const cmp =
        sortKey === 'lastPayment'
          ? a.lastPayment.localeCompare(b.lastPayment)
          : a[sortKey].localeCompare(b[sortKey])
      return sortAsc ? cmp : -cmp
    })
  }, [search, sortKey, sortAsc])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v)
    else {
      setSortKey(key)
      setSortAsc(true)
    }
    setPage(1)
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5)

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold leading-8 text-text-primary">Employees</h1>
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          placeholder="Search by name, team or account"
          className="h-11 w-full max-w-[280px] rounded-xl border border-border-silent bg-white px-4 text-sm text-text-primary outline-none placeholder:text-text-tertiary focus:border-accent-purple"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border-silent">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b border-border-silent bg-bg-primary">
              <tr>
                <th className="px-3 py-2 text-left">
                  <SortHeader
                    label="Name"
                    active={sortKey === 'name'}
                    asc={sortAsc}
                    onClick={() => toggleSort('name')}
                  />
                </th>
                <th className="px-3 py-2 text-left">
                  <SortHeader
                    label="Team"
                    active={sortKey === 'team'}
                    asc={sortAsc}
                    onClick={() => toggleSort('team')}
                  />
                </th>
                <th className="px-3 py-2 text-left font-normal text-text-secondary">
                  Account number
                </th>
                <th className="px-3 py-2 text-left">
                  <SortHeader
                    label="Last payment"
                    active={sortKey === 'lastPayment'}
                    asc={sortAsc}
                    onClick={() => toggleSort('lastPayment')}
                  />
                </th>
                <th className="px-3 py-2 text-right font-normal text-text-secondary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((employee) => (
                <tr
                  key={employee.id}
                  className="border-b border-border-silent last:border-0 hover:bg-bg-primary/40"
                >
                  <td className="px-3 py-2 text-text-primary">{employee.name}</td>
                  <td className="px-3 py-2 text-text-primary">{employee.team}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-2 font-mono text-text-primary">
                      {employee.account}
                      <CopyButton value={employee.account} />
                    </span>
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{employee.lastPayment}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(employee)}
                      className="text-sm font-medium text-[#985798] underline-offset-2 hover:underline"
                    >
                      Open details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="flex size-8 items-center justify-center rounded-lg bg-[#dadae5] disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>
        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => setPage(num)}
            className={`flex size-8 items-center justify-center rounded-lg text-sm ${
              num === currentPage
                ? 'bg-[#985798] text-white'
                : 'border border-border-silent bg-white text-text-primary'
            }`}
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="flex size-8 items-center justify-center rounded-lg border-2 border-[#985798] bg-[#ffefff] disabled:opacity-40"
        >
          <ChevronRight className="size-4 text-[#985798]" />
        </button>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border-silent bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-text-primary">{selected.name}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-text-secondary">Team</dt>
                <dd className="font-medium text-text-primary">{selected.team}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-text-secondary">Account</dt>
                <dd className="font-mono text-text-primary">{selected.account}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-text-secondary">Last payment</dt>
                <dd className="text-text-primary">{selected.lastPayment}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-6 w-full rounded-xl bg-accent-purple px-4 py-2.5 text-base font-medium text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
