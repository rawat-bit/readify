import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { fetchMyOrders } from '../services/orderService.js'
import OrderCard from '../components/orders/OrderCard.jsx'
import Pagination from '../components/common/Pagination.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import Loader from '../components/common/Loader.jsx'

const PAGE_SIZE = 10

export default function Orders() {
  const location = useLocation()
  const placedOrderId = location.state?.placedOrderId

  const [page, setPage] = useState(1)
  const [state, setState] = useState({ orders: [], total: 0, loading: true, error: '' })

  useEffect(() => {
    let cancelled = false
    setState((prev) => ({ ...prev, loading: true, error: '' }))

    fetchMyOrders({ page, pageSize: PAGE_SIZE })
      .then(({ orders, total }) => {
        if (!cancelled) setState({ orders, total, loading: false, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setState({ orders: [], total: 0, loading: false, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [page])

  const { orders, total, loading, error } = state
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Your orders</h1>

      {placedOrderId && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Order placed successfully! Your order ID is{' '}
          <strong>#{placedOrderId.slice(0, 8).toUpperCase()}</strong>.
        </p>
      )}

      <div className="mt-6">
        {loading && <Loader label="Loading your orders..." />}

        {error && (
          <div role="alert">
            <EmptyState title="Something went wrong" message={error} />
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <EmptyState
            title="No orders yet"
            message="When you place an order, it will show up here."
            action={
              <Link to="/books" className="text-blue-600 underline">
                Browse books
              </Link>
            }
          />
        )}

        {!loading && !error && orders.length > 0 && (
          <>
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  )
}