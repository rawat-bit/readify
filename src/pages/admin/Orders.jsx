import { useEffect, useState } from 'react'
import { fetchAllOrders, nextStatuses, updateOrderStatus } from '../../services/adminOrderService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'
import Pagination from '../../components/common/Pagination.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import Loader from '../../components/common/Loader.jsx'

const PAGE_SIZE = 10
const STATUS_FILTERS = ['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [state, setState] = useState({ orders: [], total: 0, loading: true, error: '' })
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  function load() {
    setState((prev) => ({ ...prev, loading: true, error: '' }))
    fetchAllOrders({ status, page, pageSize: PAGE_SIZE })
      .then(({ orders, total }) => setState({ orders, total, loading: false, error: '' }))
      .catch((err) => setState({ orders: [], total: 0, loading: false, error: err.message }))
  }

  useEffect(load, [status, page])

  async function handleStatusChange(order, newStatus) {
    setBusyId(order.id)
    setActionError('')
    try {
      await updateOrderStatus(order.id, newStatus)
      load()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const { orders, total, loading, error } = state
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Orders</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((option) => (
          <button
            key={option || 'all'}
            type="button"
            onClick={() => {
              setPage(1)
              setStatus(option)
            }}
            className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${
              status === option
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {option || 'All'}
          </button>
        ))}
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {loading && <Loader label="Loading orders..." />}
        {error && (
          <div role="alert">
            <EmptyState title="Something went wrong" message={error} />
          </div>
        )}
        {!loading && !error && orders.length === 0 && (
          <EmptyState title="No orders found" message="Try a different filter." />
        )}

        {!loading &&
          !error &&
          orders.map((order) => {
            const options = nextStatuses(order.status)
            return (
              <article key={order.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900" title={order.id}>
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-sm text-slate-500">
                      {order.profile?.username ?? 'Unknown user'} ·{' '}
                      {new Date(order.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <p className="font-bold text-slate-900">{formatCurrency(order.total_amount)}</p>
                </div>

                <ul className="mt-3 text-sm text-slate-600">
                  {order.order_items.map((item) => (
                    <li key={item.id}>
                      {item.book?.title ?? 'Book'} × {item.quantity}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-800">
                    {order.status}
                  </span>

                  {options.length > 0 && (
                    <select
                      aria-label={`Change status for order ${order.id}`}
                      disabled={busyId === order.id}
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) handleStatusChange(order, e.target.value)
                      }}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
                    >
                      <option value="" disabled>
                        Change status...
                      </option>
                      {options.map((option) => (
                        <option key={option} value={option} className="capitalize">
                          {option}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </article>
            )
          })}

        {!loading && !error && (
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        )}
      </div>
    </div>
  )
}