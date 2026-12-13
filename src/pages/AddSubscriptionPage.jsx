/**
 * AddSubscriptionPage — PLACEHOLDER
 *
 * Assigned to Manu (CIHE250963) — Subscription Management Developer.
 * Route: /subscriptions/new
 */

import { Link } from 'react-router-dom'

export default function AddSubscriptionPage() {
  return (
    <div style={{ padding: '32px 0' }}>
      <h1 style={{ fontSize: '26px', fontWeight: 600, color: '#242424', marginBottom: '8px' }}>
        Add Subscription
      </h1>
      <p style={{ color: '#626262', fontSize: '15px', marginBottom: '24px' }}>
        New subscription form.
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
        CIHE250963). Use <code>addSubscription(data)</code> from <code>useSubscriptions()</code> to
        save new records. See <code>docs/Integration_Guide.md</code> for the full data model.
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
