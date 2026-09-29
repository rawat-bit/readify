import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency.js'

export default function CartSummary({ itemCount, subtotal, canCheckout }) {
  return (
    <aside
      aria-label="Order summary"
      className="h-fit rounded-xl border border-slate-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold text-slate-900">Summary</h2>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-600">Items</dt>
          <dd>{itemCount}</dd>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
          <dt>Total</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
      </dl>

      {canCheckout ? (
        <Link
          to="/checkout"
          className="mt-5 block rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          Proceed to checkout
        </Link>
      ) : (
        <p role="alert" className="mt-5 text-sm text-amber-700">
          Fix the stock issues above to continue.
        </p>
      )}
    </aside>
  )
}