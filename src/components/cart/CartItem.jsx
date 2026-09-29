import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency.js'
import BookCover from '../books/BookCover.jsx'

export default function CartItem({ item, busy, onQuantityChange, onRemove }) {
  const { book, quantity } = item
  const maxQuantity = Math.min(book.stock, 20)
  const outOfStock = book.stock <= 0
  const overStock = !outOfStock && quantity > book.stock
  const detailsPath = `/books/${book.id}`

  const stepButton =
    'px-3 py-1 text-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <li className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <Link
        to={detailsPath}
        tabIndex={-1}
        aria-hidden="true"
        className="block w-20 shrink-0 overflow-hidden rounded-lg"
      >
        <BookCover book={book} />
      </Link>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex justify-between gap-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              <Link to={detailsPath} className="hover:text-blue-600">
                {book.title}
              </Link>
            </h2>
            <p className="text-sm text-slate-600">{book.author}</p>
          </div>
          <p className="font-semibold text-slate-900">
            {formatCurrency(Number(book.price) * quantity)}
          </p>
        </div>

        {outOfStock && (
          <p role="alert" className="text-sm text-red-600">
            This book is out of stock. Remove it to continue.
          </p>
        )}
        {overStock && (
          <p role="alert" className="text-sm text-amber-700">
            Only {book.stock} in stock. Please reduce the quantity.
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-3 text-sm">
          <div className="flex items-center rounded-lg border border-slate-300">
            <button
              type="button"
              className={stepButton}
              aria-label={`Decrease quantity of ${book.title}`}
              disabled={busy || quantity <= 1}
              onClick={() => onQuantityChange(item, quantity - 1)}
            >
              −
            </button>
            <span aria-live="polite" className="w-8 text-center">
              {quantity}
            </span>
            <button
              type="button"
              className={stepButton}
              aria-label={`Increase quantity of ${book.title}`}
              disabled={busy || quantity >= maxQuantity}
              onClick={() => onQuantityChange(item, quantity + 1)}
            >
              +
            </button>
          </div>

          <span className="text-slate-500">{formatCurrency(book.price)} each</span>

          <button
            type="button"
            disabled={busy}
            onClick={() => onRemove(item)}
            className="ml-auto text-red-600 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}