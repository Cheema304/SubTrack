/**
 * CategoryBreakdownTable — accessible data table of spending by category.
 * Shows count, monthly, annual and percentage for each active category.
 */

import { formatCurrency } from '../../utils/currency'
import './CategoryBreakdownTable.css'

export function CategoryBreakdownTable({ data, viewMode = 'monthly', onCategorySelect, selectedCategory }) {
  if (!data || data.length === 0) {
    return (
      <p className="breakdown-table__empty">No category data to display.</p>
    )
  }

  return (
    <div
      className="breakdown-table__wrap"
      role="region"
      aria-label="Spending breakdown by category"
    >
      <table className="breakdown-table">
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col" className="breakdown-table__th--center">Subscriptions</th>
            <th scope="col" className="breakdown-table__th--right">Monthly est.</th>
            <th scope="col" className="breakdown-table__th--right">Annual est.</th>
            <th scope="col" className="breakdown-table__th--right">% of total</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const isSelected = selectedCategory === row.category
            return (
              <tr
                key={row.category}
                className={`breakdown-table__row ${isSelected ? 'breakdown-table__row--selected' : ''} ${onCategorySelect ? 'breakdown-table__row--clickable' : ''}`}
                onClick={() => onCategorySelect?.(isSelected ? null : row.category)}
                aria-pressed={onCategorySelect ? isSelected : undefined}
                tabIndex={onCategorySelect ? 0 : undefined}
                onKeyDown={(e) => {
                  if (onCategorySelect && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    onCategorySelect(isSelected ? null : row.category)
                  }
                }}
              >
                <td className="breakdown-table__td--name">{row.category}</td>
                <td className="breakdown-table__td--center">{row.count}</td>
                <td className="breakdown-table__td--right breakdown-table__td--mono">
                  {formatCurrency(row.monthly)}
                </td>
                <td className="breakdown-table__td--right breakdown-table__td--mono">
                  {formatCurrency(row.annual)}
                </td>
                <td className="breakdown-table__td--right breakdown-table__td--pct">
                  {row.percentage}%
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
