import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

interface CurrencyInputProps<T extends string> {
  label: string
  value: string
  onChange: (value: string) => void
  currency: T
  currencies: readonly T[]
  onCurrencyChange: (currency: T) => void
  placeholder?: string
  error?: string
}

export function CurrencyInput<T extends string>({
  label,
  value,
  onChange,
  currency,
  currencies,
  onCurrencyChange,
  placeholder = '0.00',
  error,
}: CurrencyInputProps<T>) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="flex flex-col gap-2">
      <label className="text-base leading-5 text-[#1e1e1e]">{label}</label>
      <div
        className={`flex h-10 items-center gap-3 rounded-lg border-2 bg-white px-4 transition-colors ${
          error ? 'border-danger' : 'border-border-silent focus-within:border-accent-purple'
        }`}
      >
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-base leading-5 text-text-primary outline-none placeholder:text-text-tertiary"
        />
        <div className="relative shrink-0" ref={rootRef}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 text-[#b3b3b3] transition-colors hover:text-text-secondary"
          >
            <span className="text-base leading-5 text-text-primary">{currency}</span>
            <ChevronDown
              className={`size-5 transition-transform ${open ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
            />
          </button>
          {open && (
            <div className="absolute right-0 top-full z-20 mt-1 min-w-[88px] overflow-hidden rounded-lg border border-border-silent bg-white py-1 shadow-lg">
              {currencies.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    onCurrencyChange(c)
                    setOpen(false)
                  }}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-sm text-text-primary hover:bg-bg-primary"
                >
                  {c}
                  {c === currency && <Check className="size-4 text-accent-purple" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {error && <p className="text-sm leading-4 text-danger">{error}</p>}
    </div>
  )
}
