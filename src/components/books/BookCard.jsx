import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency.js'
import BookCover from './BookCover.jsx'
import StockStatus from './StockStatus.jsx'
import BookActions from './BookActions.jsx'

export default function BookCard({ book }) {
  const detailsPath = `/books/${book.id}`

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={detailsPath} tabIndex={-1} aria-hidden="true" className="block">
        <BookCover book={book} />
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 font-semibold text-slate-900">
          <Link
            to={detailsPath}
            className="hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {book.title}
          </Link>
        </h3>
        <p className="line-clamp-1 text-sm text-slate-600">{book.author}</p>

        <div className="mt-1 flex items-center justify-between text-sm">
          {book.rating !== null ? (
            <span
              aria-label={`Rated ${Number(book.rating).toFixed(1)} out of 5`}
              className="text-amber-600"
            >
              ★ {Number(book.rating).toFixed(1)}
            </span>
          ) : (
            <span className="text-slate-500">No ratings yet</span>
          )}
          <StockStatus stock={book.stock} />
        </div>

        <p className="mt-auto pt-2 text-lg font-bold text-slate-900">
          {formatCurrency(book.price)}
        </p>

        <BookActions book={book} />
      </div>
    </article>
  )
}