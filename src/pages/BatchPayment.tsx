import { useMemo, useRef, useState, type DragEvent } from 'react'
import { ArrowLeft, ArrowUpCircle, CheckCircle2, Download, RefreshCw, Send } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ConfirmPaymentModal } from '../components/batch/ConfirmPaymentModal'
import { usePayments } from '../context/PaymentContext'
import {
  computeBatchTotal,
  createBatchReference,
  downloadCsv,
  generateTemplateCsv,
  maskAccount,
  parseBatchFile,
  rowsToBatchItems,
  type BatchRow,
} from '../lib/batchPayment'
import {
  inferCategoryFromText,
  PAYMENT_CATEGORIES,
  type PaymentCategory,
} from '../lib/paymentCategories'
import { formatBalance } from '../components/payment/types'

type Step = 'upload' | 'review'

type SortKey = 'name' | 'team' | 'amount'
type SortDir = 'asc' | 'desc'

export function BatchPayment() {
  const navigate = useNavigate()
  const { balance, submitBatchPayment } = usePayments()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>('upload')
  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState<BatchRow[]>([])
  const [parseErrors, setParseErrors] = useState<string[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [showConfirm, setShowConfirm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [category, setCategory] = useState<PaymentCategory>('payroll')

  const total = useMemo(() => computeBatchTotal(rows), [rows])
  const canSubmit = rows.length > 0 && total > 0 && total <= balance

  const sortedRows = useMemo(() => {
    const copy = [...rows]
    copy.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'amount') cmp = a.amount - b.amount
      else cmp = a[sortKey].localeCompare(b[sortKey])
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [rows, sortKey, sortDir])

  const handleFile = async (file: File) => {
    const text = await file.text()
    const { rows: parsed, errors } = parseBatchFile(text)
    setParseErrors(errors)
    if (parsed.length === 0) return

    setFileName(file.name)
    setRows(rowsToBatchItems(parsed))
    setCategory(inferCategoryFromText(file.name))
    setStep('review')
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) void handleFile(file)
  }

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const resetUpload = () => {
    setStep('upload')
    setFileName('')
    setRows([])
    setParseErrors([])
    setCategory('payroll')
  }

  const handleConfirmSend = async () => {
    if (!canSubmit) return
    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 1600))

    const reference = createBatchReference()
    const batch = {
      id: crypto.randomUUID(),
      reference,
      title: fileName.replace(/\.(csv|xls|xlsx)$/i, '').replace(/-/g, ' ') || 'Batch payment',
      category,
      createdAt: new Date().toISOString(),
      total,
      recipientCount: rows.length,
      status: 'completed' as const,
      fileName,
      items: rows.map((r) => ({ ...r, status: 'sent' as const })),
    }

    submitBatchPayment(batch)
    setIsSubmitting(false)
    setShowConfirm(false)
    navigate(`/payments/batch/${batch.id}`)
  }

  return (
    <>
      <div className="flex w-full flex-col gap-10">
        <Link
          to="/payments"
          className="inline-flex w-fit items-center gap-2 text-base font-medium text-[#985798] hover:text-[#985798]/80"
        >
          <ArrowLeft className="size-5" />
          Payment history
        </Link>

        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold leading-8 text-text-primary">
                New batch payment
              </h1>
              <p className="text-sm leading-5 text-text-secondary">
                Upload a CSV or XLS with the recipients, accounts and amounts. You'll review the
                file before sending.
              </p>
            </div>
            {step === 'review' && (
              <p className="text-sm text-text-secondary">
                Available balance:{' '}
                <span className="font-semibold text-text-primary">{formatBalance(balance)}</span>
              </p>
            )}
          </div>

          {step === 'upload' ? (
            <div className="flex flex-col gap-6 xl:flex-row">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex min-h-[436px] flex-1 cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-6 transition-colors ${
                  dragOver
                    ? 'border-accent-purple bg-bg-primary'
                    : 'border-border-silent hover:border-accent-purple/50 hover:bg-bg-primary/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xls,.xlsx,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) void handleFile(file)
                  }}
                />
                <div className="rounded-lg bg-fresh-ice p-3">
                  <ArrowUpCircle className="size-6 text-accent-purple" />
                </div>
                <div className="text-center">
                  <p className="text-base font-semibold text-text-primary">
                    Drop your CSV or XLS here
                  </p>
                  <p className="mt-1 text-sm text-text-secondary">or click to browse files</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                  className="rounded-xl border-2 border-[#985798] bg-[#ffefff] px-4 py-2.5 text-base font-medium text-text-primary"
                >
                  Choose file
                </button>
                {parseErrors.length > 0 && (
                  <div className="mt-2 max-w-md rounded-lg bg-danger-bg px-4 py-2 text-sm text-danger">
                    {parseErrors.map((err) => (
                      <p key={err}>{err}</p>
                    ))}
                  </div>
                )}
              </div>

              <aside className="w-full max-w-[375px] shrink-0 rounded-2xl bg-bg-primary p-6 xl:w-[375px]">
                <div className="flex flex-col gap-3">
                  <h2 className="text-base font-semibold text-text-primary">Required format</h2>
                  <p className="text-sm text-text-secondary">
                    Each row must contain comma-separated values:
                  </p>
                  <ul className="flex flex-col gap-1 text-sm text-text-secondary">
                    <li>
                      <span className="mr-3 rounded bg-white px-2 py-0.5 font-mono text-xs text-text-primary">
                        name
                      </span>
                      Recipient name
                    </li>
                    <li>
                      <span className="mr-3 rounded bg-white px-2 py-0.5 font-mono text-xs text-text-primary">
                        account
                      </span>
                      Bank account or IBAN
                    </li>
                    <li>
                      <span className="mr-3 rounded bg-white px-2 py-0.5 font-mono text-xs text-text-primary">
                        amount
                      </span>
                      Amount in USD
                    </li>
                    <li>
                      <span className="mr-3 rounded bg-white px-2 py-0.5 font-mono text-xs text-text-primary">
                        team
                      </span>
                      Team name (optional)
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <h3 className="text-sm font-semibold text-text-primary">Example</h3>
                  <pre className="whitespace-pre-wrap rounded-lg border border-border-silent bg-white p-3 text-sm leading-5 text-text-secondary">
                    {`Peter Nombs,94839023904954,4200,Brigade 1
Sophie Lin,83749560956723,5100,Team Nice
Marcus Jett,75648475847512,4600,Brigade 2`}
                  </pre>
                  <button
                    type="button"
                    onClick={() => downloadCsv('batch-payment-template.csv', generateTemplateCsv())}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#985798] bg-[#ffefff] px-4 py-2.5 text-base font-medium text-text-primary"
                  >
                    <Download className="size-5" />
                    Template
                  </button>
                </div>
              </aside>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4 rounded-2xl bg-[#ebffee] p-3">
                <div className="rounded-lg bg-[#cff7d3] p-3">
                  <CheckCircle2 className="size-6 text-success" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-text-primary">{fileName}</p>
                  <p className="text-sm text-text-secondary">{rows.length} rows parsed</p>
                </div>
                <button
                  type="button"
                  onClick={resetUpload}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#985798] hover:bg-white/60"
                >
                  <RefreshCw className="size-4" />
                  Replace file
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <label className="text-sm text-text-secondary">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PaymentCategory)}
                    className="h-10 rounded-lg border border-border-silent bg-white px-3 text-sm text-text-primary outline-none focus:border-accent-purple"
                  >
                    {PAYMENT_CATEGORIES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border-silent">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-sm">
                    <thead>
                      <tr className="border-b border-border-silent bg-white">
                        <th className="px-3 py-2 text-left font-normal text-text-secondary">#</th>
                        <th className="px-3 py-2 text-left">
                          <button
                            type="button"
                            onClick={() => toggleSort('name')}
                            className="font-normal text-text-secondary hover:text-text-primary"
                          >
                            Recipient {sortKey === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                          </button>
                        </th>
                        <th className="px-3 py-2 text-left">
                          <button
                            type="button"
                            onClick={() => toggleSort('team')}
                            className="font-normal text-text-secondary hover:text-text-primary"
                          >
                            Team {sortKey === 'team' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                          </button>
                        </th>
                        <th className="px-3 py-2 text-left font-normal text-text-secondary">
                          Account
                        </th>
                        <th className="px-3 py-2 text-left">
                          <button
                            type="button"
                            onClick={() => toggleSort('amount')}
                            className="font-normal text-text-secondary hover:text-text-primary"
                          >
                            Amount {sortKey === 'amount' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                          </button>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRows.map((row, index) => (
                        <tr key={row.id} className="border-b border-border-silent last:border-0">
                          <td className="px-3 py-2 text-text-muted">{index + 1}</td>
                          <td className="px-3 py-2 text-text-primary">{row.name}</td>
                          <td className="px-3 py-2 text-text-primary">{row.team}</td>
                          <td className="px-3 py-2 font-mono text-text-secondary">
                            {maskAccount(row.account)}
                          </td>
                          <td className="px-3 py-2 font-medium text-text-primary">
                            {formatBalance(row.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-silent pt-4">
                <div>
                  <p className="text-sm text-text-secondary">Total to be sent</p>
                  <p className="text-2xl font-semibold text-text-primary">{formatBalance(total)}</p>
                  {!canSubmit && total > balance && (
                    <p className="mt-1 text-sm text-danger">Insufficient company balance</p>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={resetUpload}
                    className="rounded-xl border-2 border-[#985798] bg-white px-5 py-2.5 text-base font-medium text-[#985798]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!canSubmit}
                    onClick={() => setShowConfirm(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-purple px-5 py-2.5 text-base font-medium text-white hover:bg-accent-purple/90 disabled:cursor-not-allowed disabled:bg-[#dadae5] disabled:text-text-secondary"
                  >
                    <Send className="size-5" />
                    Send to review
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showConfirm && (
        <ConfirmPaymentModal
          onCancel={() => setShowConfirm(false)}
          onConfirm={handleConfirmSend}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  )
}
