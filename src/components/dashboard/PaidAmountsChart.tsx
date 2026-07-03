import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

const chartData = [
  { month: 'Jun', value: 72000, forecast: null },
  { month: 'Jul', value: 68000, forecast: null },
  { month: 'Aug', value: 75000, forecast: null },
  { month: 'Sep', value: 82000, forecast: null },
  { month: 'Oct', value: 78000, forecast: null },
  { month: 'Nov', value: 91000, forecast: null },
  { month: 'Dec', value: 88000, forecast: null },
  { month: 'Jan', value: 95000, forecast: null },
  { month: 'Feb', value: 87000, forecast: null },
  { month: 'Mar', value: 102000, forecast: null },
  { month: 'Apr', value: 98000, forecast: null },
  { month: 'May', value: 105000, forecast: 105000 },
  { month: 'Jun', value: null, forecast: 112000 },
]

const tabs = ['1m', '3m', '6m', '12m', 'All'] as const

export function PaidAmountsChart() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('1m')

  return (
    <div className="flex w-full flex-col gap-6 rounded-lg border border-border-silent p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold leading-6 text-[#1e1e1e]">Paid amounts</h2>
          <p className="text-base leading-5 text-text-secondary">
            Monthly total <span className="mx-0.5">•</span> last 12 months
          </p>
        </div>

        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 text-sm leading-4 transition-colors ${
                activeTab === tab
                  ? 'border-b-2 border-text-primary font-medium text-text-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2d9f6f" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#2d9f6f" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="areaPurple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9b6dd7" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#9b6dd7" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e4e5e6" strokeDasharray="0" vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#595959', fontSize: 14, fontFamily: 'Outfit' }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#595959', fontSize: 14, fontFamily: 'Outfit' }}
              tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
              domain={[50000, 120000]}
              ticks={[53000, 69000, 84000, 100000, 115000]}
              width={48}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#2d9f6f"
              strokeWidth={2}
              fill="url(#areaGreen)"
              dot={false}
              connectNulls={false}
            />
            <Area
              type="monotone"
              dataKey="forecast"
              stroke="#9b6dd7"
              strokeWidth={2}
              strokeDasharray="6 4"
              fill="url(#areaPurple)"
              dot={false}
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
