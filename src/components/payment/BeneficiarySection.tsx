import { Check, Search } from 'lucide-react'
import { NewBeneficiaryForm } from './NewBeneficiaryForm'
import { SectionCard } from './SectionCard'
import { ToggleGroup } from './ToggleGroup'
import type { Beneficiary, BeneficiaryTab } from './types'

interface BeneficiarySectionProps {
  beneficiaries: Beneficiary[]
  tab: BeneficiaryTab
  onTabChange: (tab: BeneficiaryTab) => void
  search: string
  onSearchChange: (value: string) => void
  selectedId: string | null
  onSelect: (beneficiary: Beneficiary) => void
  onCreate: (data: { name: string; iban: string; email?: string }) => void
}

export function BeneficiarySection({
  beneficiaries,
  tab,
  onTabChange,
  search,
  onSearchChange,
  selectedId,
  onSelect,
  onCreate,
}: BeneficiarySectionProps) {
  const query = search.trim().toLowerCase()
  const filtered = beneficiaries.filter(
    (b) =>
      b.name.toLowerCase().includes(query) ||
      b.iban.includes(query) ||
      b.email?.toLowerCase().includes(query),
  )

  return (
    <SectionCard title="Benefeciary" className="h-[446px]">
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        <ToggleGroup
          value={tab}
          options={[
            { value: 'saved', label: 'Saved beneficiary' },
            { value: 'new', label: 'New beneficiary' },
          ]}
          onChange={onTabChange}
        />

        {tab === 'saved' ? (
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-text-tertiary" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by name, IBAN or account"
                className="h-10 w-full rounded-lg border-2 border-border-silent bg-white pl-10 pr-4 text-base leading-5 text-text-primary outline-none placeholder:text-text-tertiary focus:border-accent-purple"
              />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <p className="text-sm text-text-secondary">No beneficiaries found</p>
                  <button
                    type="button"
                    onClick={() => onTabChange('new')}
                    className="mt-2 text-sm font-medium text-accent-purple hover:underline"
                  >
                    Add new beneficiary
                  </button>
                </div>
              ) : (
                filtered.map((beneficiary) => {
                  const selected = selectedId === beneficiary.id
                  return (
                    <button
                      key={beneficiary.id}
                      type="button"
                      onClick={() => onSelect(beneficiary)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                        selected ? 'bg-bg-primary ring-1 ring-accent-purple/20' : 'hover:bg-bg-primary/50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-medium leading-5 text-text-primary">
                          {beneficiary.name}
                        </p>
                        <p className="mt-1 text-sm leading-4 text-text-secondary">
                          IBAN {beneficiary.iban}
                        </p>
                      </div>
                      {selected && (
                        <Check className="size-5 shrink-0 text-accent-purple" strokeWidth={2} />
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </>
        ) : (
          <NewBeneficiaryForm
            onSave={onCreate}
            onCancel={() => onTabChange('saved')}
          />
        )}
      </div>
    </SectionCard>
  )
}
