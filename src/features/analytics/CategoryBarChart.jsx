/**
 * CategoryBarChart — horizontal bar chart for the analytics page.
 * Supports monthly/annual toggle via the viewMode prop.
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { formatCurrency } from '../../utils/currency'
import './CategoryBarChart.css'

const CHART_COLOURS = [
  '#262626',
  '#5a5a5a',
  '#946a24',
  '#8a8a8a',
  '#c89040',
  '#3a3a3a',
  '#b8b8b8',
  '#707070',
]

function CustomTooltip({ active, payload, viewMode }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  const value = viewMode === 'annual' ? item.annual : item.monthly
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{item.category}</p>
      <p className="chart-tooltip__value">
        {formatCurrency(value)}
        <span className="chart-tooltip__unit">/{viewMode === 'annual' ? 'yr' : 'mo'} est.</span>
      </p>
      <p className="chart-tooltip__pct">{item.count} subscription{item.count !== 1 ? 's' : ''}</p>
    </div>
  )
}

export function CategoryBarChart({ data, viewMode = 'monthly', selectedCategory = null }) {
  if (!data || data.length === 0) {
    return (
      <p className="category-bar__empty">No active subscription data to display.</p>
    )
  }

  const dataKey = viewMode === 'annual' ? 'annual' : 'monthly'
  const chartHeight = Math.max(200, data.length * 48)

  return (
    <div className="category-bar">
      {/* Accessible textual alternative */}
      <p className="sr-only">
        Estimated {viewMode === 'annual' ? 'annual' : 'monthly'} spending by category:{' '}
        {data
          .map((d) => `${d.category}: ${formatCurrency(viewMode === 'annual' ? d.annual : d.monthly)}`)
          .join(', ')}.
      </p>

      <ResponsiveContainer width="100%" height={chartHeight} aria-hidden="true">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 70, left: 0, bottom: 0 }}
        >
          <CartesianGrid horizontal={false} stroke="#ebebeb" strokeDasharray="3 3" />
          <XAxis
            type="number"
            tickFormatter={(v) => formatCurrency(v, { showCents: false })}
            tick={{ fontSize: 12, fill: '#757575' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="category"
            width={130}
            tick={{ fontSize: 13, fill: '#626262' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip viewMode={viewMode} />}
            cursor={{ fill: 'rgba(0,0,0,0.04)' }}
          />
          <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} maxBarSize={30}>
            {data.map((entry, index) => {
              const isSelected = selectedCategory && selectedCategory !== entry.category
              return (
                <Cell
                  key={entry.category}
                  fill={CHART_COLOURS[index % CHART_COLOURS.length]}
                  opacity={isSelected ? 0.35 : 1}
                />
              )
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
