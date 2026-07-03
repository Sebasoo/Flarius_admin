interface PayoutTeam {
  name: string
  amount: string
  employees: number
  percent: number
}

const teams: PayoutTeam[] = [
  { name: 'Brigade 1', amount: '$9,300', employees: 2, percent: 38 },
  { name: 'Brigade 2', amount: '$18,850', employees: 5, percent: 65 },
  { name: 'Team Nice', amount: '$24,650', employees: 5, percent: 100 },
  { name: 'Brigade 3', amount: '$11,600', employees: 3, percent: 47 },
  { name: 'Brigade 4MP', amount: '$12,300', employees: 3, percent: 53 },
]

export function PayoutByTeam() {
  return (
    <div className="flex flex-1 flex-col gap-6 rounded-lg border border-border-silent p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold leading-6 text-[#1e1e1e]">Payout by team</h2>
        <p className="text-base leading-5 text-text-secondary">Latest run distribution</p>
      </div>

      <div className="flex flex-col gap-4">
        {teams.map((team) => (
          <div key={team.name} className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm leading-4">
              <span className="text-text-primary">{team.name}</span>
              <span className="text-text-secondary">
                {team.amount} · {team.employees}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-lg bg-fresh-ice">
              <div
                className="h-full rounded-lg bg-accent-pink transition-all"
                style={{ width: `${team.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
