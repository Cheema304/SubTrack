/**
 * SubscriptionDetailsPage — PLACEHOLDER
 *
 * Assigned to Manu (CIHE250963) — Subscription Management Developer.
 * Route: /subscriptions/:id
 */

import { Link } from 'react-router-dom'

export default function SubscriptionDetailsPage() {
  return (
    <div style={{ padding: '32px 0' }}>
      <h1 style={{ fontSize: '26px', fontWeight: 600, color: '#242424', marginBottom: '8px' }}>
        Subscription Details
      </h1>
      <p style={{ color: '#626262', fontSize: '15px', marginBottom: '24px' }}>
        Individual subscription detail view.
      </p>
      <p
        style={{
          color: '#757575',
          fontSize: '14px',
          padding: '20px',
          background: '#f5f5f5',
          borderRadius: '8px',
          border: '1px solid #dedede',
          marginBottom: '16px',
        }}
      >
        This page is scheduled for implementation by the subscription management developer (Manu,
        CIHE250963). Use the <code>:id</code> route parameter with <code>useSubscriptions()</code>{' '}
        to look up individual records. See <code>docs/Integration_Guide.md</code>.
      </p>
      <Link
        to="/subscriptions"
        style={{ color: '#946a24', fontSize: '14px', textDecoration: 'underline' }}
      >
        ← Back to subscriptions
      </Link>
    </div>
  )
}
