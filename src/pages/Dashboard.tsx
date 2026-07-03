import { EmployeesByCountry } from '../components/dashboard/EmployeesByCountry'
import { PaidAmountsChart } from '../components/dashboard/PaidAmountsChart'
import { PayoutByTeam } from '../components/dashboard/PayoutByTeam'
import { StatCard } from '../components/dashboard/StatCard'
import { TagBadge } from '../components/dashboard/TagBadge'

export function Dashboard() {
  return (
    <>
      <h1 className="text-2xl font-semibold leading-8 text-text-primary">Dashboard</h1>

      <div className="flex w-full flex-wrap gap-6">
        <StatCard
          label="Total paid (year)"
          value="$904k"
          badge={<TagBadge variant="success">+12.4%</TagBadge>}
        />
        <StatCard
          label="Success rate"
          value="98.4%"
          badge={<TagBadge variant="success">+0.6%</TagBadge>}
        />
        <StatCard
          label="Last payroll"
          value="$78,700"
          badge={<TagBadge variant="danger">-17.7%</TagBadge>}
        />
        <StatCard
          label="Next payroll"
          value="$93,900"
          badge={<TagBadge variant="ai">AI predict</TagBadge>}
        />
      </div>

      <PaidAmountsChart />

      <div className="flex w-full flex-wrap gap-6">
        <EmployeesByCountry />
        <PayoutByTeam />
      </div>
    </>
  )
}
