/**
 * SpendingByCategoryChart — horizontal bar chart of estimated monthly spend by category.
 * Uses Recharts BarChart. Provides a textual summary as an accessible alternative.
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
import { EmptyState } from '../../components/feedback/EmptyState'
import { BarChart2 } from 'lucide-react'
import './SpendingByCategoryChart.css'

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

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { category, monthly } = payload[0].payload
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{category}</p>
      <p className="chart-tooltip__value">{formatCurrency(monthly)}/mo (est.)</p>
    </div>
  )
}

export function SpendingByCategoryChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={<BarChart2 size={28} strokeWidth={1.5} />}
        title="No spending data"
        message="Add active subscriptions to see spending by category."
        inline
      />
    )
  }

  return (
    <div className="category-chart">
      {/* Accessible textual alternative */}
      <p className="sr-only">
        Estimated monthly spending by category:{' '}
        {data.map((d) => `${d.category}: ${formatCurrency(d.monthly)}`).join(', ')}.
      </p>

      <ResponsiveContainer width="100%" height={Math.max(180, data.length * 44)}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 60, left: 0, bottom: 0 }}
          aria-hidden="true"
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
            width={120}
            tick={{ fontSize: 13, fill: '#626262' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
          <Bar dataKey="monthly" radius={[0, 4, 4, 0]} maxBarSize={28}>
            {data.map((entry, index) => (
              <Cell
                key={entry.category}
                fill={CHART_COLOURS[index % CHART_COLOURS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Monetary labels alongside bars — rendered as screen-readable legend */}
      <ul className="category-chart__legend" aria-label="Category spending amounts">
        {data.map((d, i) => (
          <li key={d.category} className="category-chart__legend-item">
            <span
              className="category-chart__legend-swatch"
              style={{ background: CHART_COLOURS[i % CHART_COLOURS.length] }}
              aria-hidden="true"
            />
            <span className="category-chart__legend-name">{d.category}</span>
            <span className="category-chart__legend-value">{formatCurrency(d.monthly)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
