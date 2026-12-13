/**
 * CategoryDonutChart — restrained donut chart showing expenditure distribution.
 * Provides accessible textual alternative. Does not rely on colour alone.
 */

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { formatCurrency } from '../../utils/currency'
import './CategoryDonutChart.css'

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
  const { category, monthly, annual, percentage } = payload[0].payload
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{category}</p>
      <p className="chart-tooltip__value">
        {viewMode === 'annual' ? formatCurrency(annual) : formatCurrency(monthly)}
        <span className="chart-tooltip__unit">/{viewMode === 'annual' ? 'yr' : 'mo'} est.</span>
      </p>
      <p className="chart-tooltip__pct">{percentage}% of total</p>
    </div>
  )
}

function CustomLegend({ data, viewMode }) {
  return (
    <ul className="donut-legend" aria-label="Expenditure distribution">
      {data.map((item, i) => (
        <li key={item.category} className="donut-legend__item">
          <span
            className="donut-legend__swatch"
            style={{ background: CHART_COLOURS[i % CHART_COLOURS.length] }}
            aria-hidden="true"
          />
          <span className="donut-legend__name">{item.category}</span>
          <span className="donut-legend__pct">{item.percentage}%</span>
          <span className="donut-legend__amount">
            {viewMode === 'annual'
              ? formatCurrency(item.annual)
              : formatCurrency(item.monthly)}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function CategoryDonutChart({ data, viewMode = 'monthly' }) {
  if (!data || data.length === 0) {
    return (
      <p className="donut-chart__empty">No active subscription data to display.</p>
    )
  }

  const chartKey = viewMode === 'annual' ? 'annual' : 'monthly'

  return (
    <div className="donut-chart">
      {/* Accessible textual summary */}
      <p className="sr-only">
        Expenditure distribution by category (
        {viewMode === 'annual' ? 'annual' : 'monthly'} estimates):{' '}
        {data
          .map(
            (d) =>
              `${d.category}: ${viewMode === 'annual' ? formatCurrency(d.annual) : formatCurrency(d.monthly)}, ${d.percentage}%`
          )
          .join('; ')}.
      </p>

      <div className="donut-chart__chart-row">
        <div className="donut-chart__chart" aria-hidden="true">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data}
                dataKey={chartKey}
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.category}
                    fill={CHART_COLOURS[index % CHART_COLOURS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                content={<CustomTooltip viewMode={viewMode} />}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="donut-chart__legend-wrap">
          <CustomLegend data={data} viewMode={viewMode} />
        </div>
      </div>
    </div>
  )
}
