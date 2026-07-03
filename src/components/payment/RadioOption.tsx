import { Check } from 'lucide-react'

interface RadioOptionProps {
  title: string
  description: string
  price?: string
  selected: boolean
  onSelect: () => void
}

export function RadioOption({ title, description, price, selected, onSelect }: RadioOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-center gap-5 rounded-xl border px-4 py-3 text-left transition-colors ${
        selected
          ? 'border-border-silent bg-bg-primary'
          : 'border-border-silent bg-white hover:bg-bg-primary/40'
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-4 text-text-primary">{title}</p>
        <p className="mt-1.5 text-sm leading-4 text-text-secondary">{description}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {price && <span className="text-sm font-semibold leading-4 text-text-primary">{price}</span>}
        <span
          className={`flex size-4 items-center justify-center rounded-full border-2 ${
            selected ? 'border-accent-purple bg-accent-purple' : 'border-border-silent bg-white'
          }`}
        >
          {selected && <Check className="size-2.5 text-white" strokeWidth={3} />}
        </span>
      </div>
    </button>
  )
}
