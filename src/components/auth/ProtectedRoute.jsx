import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import Loader from '../common/Loader.jsx'

export default function ProtectedRoute({ requireAdmin = false }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loader />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  // Non-admin ko sirf home par bhejo, koi detail nahi batani
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}