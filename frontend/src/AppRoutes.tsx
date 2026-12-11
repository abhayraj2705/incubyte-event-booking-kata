import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { AdminEventsPage } from './features/admin/AdminEventsPage'
import { GuestOnly, RequireAdmin, RequireAuth } from './features/auth/guards'
import { LoginPage } from './features/auth/LoginPage'
import { RegisterPage } from './features/auth/RegisterPage'
import { MyBookingsPage } from './features/bookings/MyBookingsPage'
import { DashboardPage } from './features/events/DashboardPage'

/**
 * Every page of the app and who may see it. The guards only shape the UI:
 * the API's 401/403 responses are what actually protect the data.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route path="admin" element={<RequireAdmin><AdminEventsPage /></RequireAdmin>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
