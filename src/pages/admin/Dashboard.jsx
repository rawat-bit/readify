import { useEffect, useState } from 'react'
import { fetchDashboardStats } from '../../services/adminStatsService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'
import EmptyState from '../../components/common/EmptyState.jsx'
import Loader from '../../components/common/Loader.jsx'

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  )
}

export default function Dashboard() {
  const [state, setState] = useState({ stats: null, loading: true, error: '' })

  useEffect(() => {
    let cancelled = false
    fetchDashboardStats()
      .then((stats) => {
        if (!cancelled) setState({ stats, loading: false, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setState({ stats: null, loading: false, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const { stats, loading, error } = state

  if (loading) return <Loader label="Loading dashboard..." />
  if (error) {
    return (
      <div role="alert">
        <EmptyState title="Something went wrong" message={error} />
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total books" value={stats.totalBooks} />
        <StatCard label="Total orders" value={stats.totalOrders} />
        <StatCard label="Pending orders" value={stats.pendingOrders} />
        <StatCard label="Revenue" value={formatCurrency(stats.revenue)} />
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Revenue includes confirmed, shipped and delivered orders.
      </p>
    </div>
  )
}