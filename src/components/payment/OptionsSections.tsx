import { SectionCard } from './SectionCard'
import { RadioOption } from './RadioOption'
import { chargeTypes, deliveryMethods, type ChargeType, type DeliveryMethod } from './types'

interface DeliveryMethodSectionProps {
  value: DeliveryMethod
  onChange: (value: DeliveryMethod) => void
}

export function DeliveryMethodSection({ value, onChange }: DeliveryMethodSectionProps) {
  return (
    <SectionCard title="Delivery method" className="h-[290px]">
      <div className="flex flex-col gap-2">
        {(Object.keys(deliveryMethods) as DeliveryMethod[]).map((key) => {
          const method = deliveryMethods[key]
          return (
            <RadioOption
              key={key}
              title={method.label}
              description={method.description}
              price={`$${method.fee.toFixed(2)}`}
              selected={value === key}
              onSelect={() => onChange(key)}
            />
          )
        })}
      </div>
    </SectionCard>
  )
}

interface ChargesSectionProps {
  value: ChargeType
  onChange: (value: ChargeType) => void
}

export function ChargesSection({ value, onChange }: ChargesSectionProps) {
  return (
    <SectionCard title="Charges" className="h-[290px]">
      <div className="flex flex-col gap-2">
        {(Object.keys(chargeTypes) as ChargeType[]).map((key) => {
          const charge = chargeTypes[key]
          return (
            <RadioOption
              key={key}
              title={charge.label}
              description={charge.description}
              selected={value === key}
              onSelect={() => onChange(key)}
            />
          )
        })}
      </div>
    </SectionCard>
  )
}
