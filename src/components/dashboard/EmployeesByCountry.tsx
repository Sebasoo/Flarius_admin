import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'

const countries = [
  { name: 'India', count: 8, percent: '44%', color: '#f5c842' },
  { name: 'Indonesia', count: 4, percent: '22%', color: '#7eb8e8' },
  { name: 'Philippines', count: 3, percent: '17%', color: '#9b6dd7' },
  { name: 'Malaysia', count: 2, percent: '11%', color: '#f08c4a' },
  { name: 'Other', count: 1, percent: '6%', color: '#5cb87a' },
]

const pieData = countries.map((c) => ({ name: c.name, value: c.count, color: c.color }))

export function EmployeesByCountry() {
  return (
    <div className="flex flex-1 flex-col gap-6 rounded-lg border border-border-silent p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold leading-6 text-[#1e1e1e]">Employees by country</h2>
        <p className="text-base leading-5 text-text-secondary">Where your team is based</p>
      </div>

      <div className="flex flex-wrap items-center gap-10">
        <div className="relative mx-auto h-[222px] w-[222px] shrink-0 sm:mx-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={72}
                outerRadius={110}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold leading-8 text-text-primary">18</span>
            <span className="text-base leading-5 text-text-muted">employees</span>
          </div>
        </div>

        <div className="flex min-w-[183px] flex-1 flex-col gap-2">
          {countries.map((country) => (
            <div key={country.name} className="flex items-center gap-2 text-sm leading-4">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: country.color }}
              />
              <span className="min-w-0 flex-1 text-text-primary">{country.name}</span>
              <span className="text-text-secondary">{country.count}</span>
              <span className="w-8 text-right text-text-tertiary">{country.percent}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
