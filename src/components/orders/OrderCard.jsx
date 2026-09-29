import { formatCurrency } from '../../utils/formatCurrency.js'

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function OrderCard({ order }) {
  const address = order.shipping_address || {}
  const date = new Date(order.created_at).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900" title={order.id}>
            Order #{order.id.slice(0, 8).toUpperCase()}
          </h2>
          <p className="text-sm text-slate-500">Placed on {date}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            statusStyles[order.status] || 'bg-slate-100 text-slate-800'
          }`}
        >
          {order.status}
        </span>
      </header>

      <ul className="mt-4 divide-y divide-slate-100 text-sm">
        {order.order_items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 py-2">
            <span className="text-slate-800">
              {item.book?.title ?? 'Book'} × {item.quantity}
            </span>
            <span className="shrink-0 text-slate-600">
              {formatCurrency(item.price)} each
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-slate-200 pt-4">
        <address className="text-sm not-italic text-slate-600">
          <span className="block font-medium text-slate-800">{address.full_name}</span>
          <span className="block">{address.address_line1}</span>
          {address.address_line2 && <span className="block">{address.address_line2}</span>}
          <span className="block">
            {address.city}, {address.state} {address.pincode}
          </span>
          <span className="block">Mobile: {address.phone}</span>
        </address>
        <p className="text-lg font-bold text-slate-900">{formatCurrency(order.total_amount)}</p>
      </div>
    </article>
  )
}