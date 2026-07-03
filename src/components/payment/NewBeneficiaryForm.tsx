import { useState, type FormEvent } from 'react'
import { UserPlus } from 'lucide-react'

interface NewBeneficiaryFormProps {
  onSave: (data: { name: string; iban: string; email?: string }) => void
  onCancel: () => void
}

export function NewBeneficiaryForm({ onSave, onCancel }: NewBeneficiaryFormProps) {
  const [name, setName] = useState('')
  const [iban, setIban] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; iban?: string; email?: string }>({})

  const validate = () => {
    const next: typeof errors = {}
    if (!name.trim()) next.name = 'Enter full name'
    if (!iban.trim()) next.iban = 'Enter IBAN or account number'
    else if (iban.replace(/\s/g, '').length < 8) next.iban = 'IBAN must be at least 8 characters'
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Invalid email address'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onSave({
      name: name.trim(),
      iban: iban.replace(/\s/g, ''),
      email: email.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm leading-4 text-text-secondary">Full name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Angela Brown"
          className={`h-10 rounded-lg border-2 bg-white px-4 text-base outline-none ${
            errors.name ? 'border-danger' : 'border-border-silent focus:border-accent-purple'
          }`}
        />
        {errors.name && <p className="text-sm text-danger">{errors.name}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm leading-4 text-text-secondary">IBAN / Account number</label>
        <input
          value={iban}
          onChange={(e) => setIban(e.target.value)}
          placeholder="e.g. 83746293849567"
          className={`h-10 rounded-lg border-2 bg-white px-4 text-base outline-none ${
            errors.iban ? 'border-danger' : 'border-border-silent focus:border-accent-purple'
          }`}
        />
        {errors.iban && <p className="text-sm text-danger">{errors.iban}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm leading-4 text-text-secondary">
          Email <span className="text-text-tertiary">(optional)</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          className={`h-10 rounded-lg border-2 bg-white px-4 text-base outline-none ${
            errors.email ? 'border-danger' : 'border-border-silent focus:border-accent-purple'
          }`}
        />
        {errors.email && <p className="text-sm text-danger">{errors.email}</p>}
      </div>

      <div className="mt-auto flex gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-border-silent px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-primary"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent-purple px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-purple/90"
        >
          <UserPlus className="size-4" />
          Save beneficiary
        </button>
      </div>
    </form>
  )
}
