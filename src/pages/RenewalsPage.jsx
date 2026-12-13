/**
 * RenewalsPage — PLACEHOLDER
 *
 * Assigned to Sonam Tobgay (CIHE251096) — Renewal Management & Deployment Developer.
 * Route: /renewals
 */

export default function RenewalsPage() {
  return (
    <div style={{ padding: '32px 0' }}>
      <h1 style={{ fontSize: '26px', fontWeight: 600, color: '#242424', marginBottom: '8px' }}>
        Upcoming Renewals
      </h1>
      <p style={{ color: '#626262', fontSize: '15px', marginBottom: '24px' }}>
        Renewal tracking, overdue management, and mark-as-renewed controls.
      </p>
      <p
        style={{
          color: '#757575',
          fontSize: '14px',
          padding: '20px',
          background: '#f5f5f5',
          borderRadius: '8px',
          border: '1px solid #dedede',
        }}
      >
        This page is scheduled for implementation by the renewal management developer (Sonam
        Tobgay, CIHE251096). Use <code>upcomingRenewals()</code> from{' '}
        <code>subscriptionCalculations.js</code> and <code>updateSubscription(id, changes)</code>{' '}
        from <code>useSubscriptions()</code> to implement mark-as-renewed. See{' '}
        <code>docs/Integration_Guide.md</code>.
      </p>
    </div>
  )
}
