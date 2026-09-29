import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchBookById } from '../services/bookService.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import BookCover from '../components/books/BookCover.jsx'
import StockStatus from '../components/books/StockStatus.jsx'
import AddToCartPanel from '../components/books/AddToCartPanel.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import Loader from '../components/common/Loader.jsx'


export default function BookDetails() {
  const { id } = useParams()
  const [state, setState] = useState({ book: null, loading: true, error: '' })

  useEffect(() => {
    let cancelled = false
    setState({ book: null, loading: true, error: '' })

    fetchBookById(id)
      .then((book) => {
        if (!cancelled) setState({ book, loading: false, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setState({ book: null, loading: false, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const { book, loading, error } = state

  if (loading) return <Loader label="Loading book..." />

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10" role="alert">
        <EmptyState title="Something went wrong" message={error} />
      </div>
    )
  }

  if (!book) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <EmptyState
          title="Book not found"
          message="This book does not exist or was removed."
          action={
            <Link to="/books" className="text-blue-600 underline">
              Back to books
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/books" className="text-sm text-blue-600 underline">
        &larr; Back to books
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-[18rem_1fr]">
        <div className="mx-auto w-full max-w-xs overflow-hidden rounded-xl shadow-md">
          <BookCover book={book} />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-slate-900">{book.title}</h1>
          <p className="mt-1 text-lg text-slate-600">by {book.author}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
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

          <p className="mt-4 text-3xl font-bold text-slate-900">
            {formatCurrency(book.price)}
          </p>
                    <AddToCartPanel book={book} />

          <dl className="mt-6 grid grid-cols-[6rem_1fr] gap-y-2 text-sm">
            <dt className="text-slate-500">Category</dt>
            <dd>
              {book.category ? (
                <Link
                  to={`/books?category=${encodeURIComponent(book.category)}`}
                  className="text-blue-600 underline"
                >
                  {book.category}
                </Link>
              ) : (
                '-'
              )}
            </dd>
            <dt className="text-slate-500">ISBN</dt>
            <dd className="text-slate-800">{book.isbn || '-'}</dd>
          </dl>

          <h2 className="mt-8 text-lg font-semibold text-slate-900">About this book</h2>
          <p className="mt-2 whitespace-pre-line text-slate-700">
            {book.description || 'No description available yet.'}
          </p>
        </div>
      </div>
    </div>
  )
}