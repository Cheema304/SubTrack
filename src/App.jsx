/**
 * App.jsx — Root application component.
 * Sets up React Router, context providers, and the route tree.
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SubscriptionProvider } from './context/SubscriptionContext'
import { PreferencesProvider } from './context/PreferencesContext'
import { AppLayout } from './components/layout/AppLayout'

// Fully implemented pages
import DashboardPage from './pages/DashboardPage'
import AnalyticsPage from './pages/AnalyticsPage'
import NotFoundPage from './pages/NotFoundPage'

// Placeholder pages (pending team member implementation)
import SubscriptionsPage from './pages/SubscriptionsPage'
import AddSubscriptionPage from './pages/AddSubscriptionPage'
import SubscriptionDetailsPage from './pages/SubscriptionDetailsPage'
import EditSubscriptionPage from './pages/EditSubscriptionPage'
import RenewalsPage from './pages/RenewalsPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <BrowserRouter>
      <PreferencesProvider>
        <SubscriptionProvider>
          <Routes>
            {/* Shared layout wrapping all application pages */}
            <Route element={<AppLayout />}>
              {/* Muhammad's pages — fully implemented */}
              <Route index element={<DashboardPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />

              {/* Manu's pages — placeholder */}
              <Route path="subscriptions" element={<SubscriptionsPage />} />
              <Route path="subscriptions/new" element={<AddSubscriptionPage />} />
              <Route path="subscriptions/:id" element={<SubscriptionDetailsPage />} />
              <Route path="subscriptions/:id/edit" element={<EditSubscriptionPage />} />

              {/* Sonam's pages — placeholder */}
              <Route path="renewals" element={<RenewalsPage />} />
              <Route path="settings" element={<SettingsPage />} />

              {/* Catch-all — Muhammad */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </SubscriptionProvider>
      </PreferencesProvider>
    </BrowserRouter>
  )
}
