import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { useWishlist } from '../hooks/useWishlist.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import BookCover from '../components/books/BookCover.jsx'
import StockStatus from '../components/books/StockStatus.jsx'
import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import Loader from '../components/common/Loader.jsx'

export default function Wishlist() {
  const { items, loading, error, remove } = useWishlist()
  const { addItem } = useCart()
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  async function run(itemId, action) {
    setBusyId(itemId)
    setActionError('')
    try {
      await action()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  // Pehle cart mein daalo, safal hone par hi wishlist se hatao
  const handleMoveToCart = (item) =>
    run(item.id, async () => {
      await addItem(item.book.id, 1)
      await remove(item.book.id)
    })
  const handleRemove = (item) => run(item.id, () => remove(item.book.id))

  if (loading) return <Loader label="Loading your wishlist..." />

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Your wishlist</h1>

      <div className="mt-6">
        {error && (
          <div role="alert">
            <EmptyState title="Something went wrong" message={error} />
          </div>
        )}

        {!error && items.length === 0 && (
          <EmptyState
            title="Your wishlist is empty"
            message="Tap the heart on any book to save it here."
            action={
              <Link to="/books" className="text-blue-600 underline">
                Browse books
              </Link>
            }
          />
        )}

        {!error && items.length > 0 && (
          <>
            {actionError && (
              <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {actionError}
              </p>
            )}
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <Link to={`/books/${item.book.id}`} tabIndex={-1} aria-hidden="true">
                    <BookCover book={item.book} />
                  </Link>
                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <h2 className="line-clamp-2 font-semibold text-slate-900">
                      <Link to={`/books/${item.book.id}`} className="hover:text-blue-600">
                        {item.book.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-slate-600">{item.book.author}</p>
                    <StockStatus stock={item.book.stock} />
                    <p className="pt-1 text-lg font-bold text-slate-900">
                      {formatCurrency(item.book.price)}
                    </p>

                    <div className="mt-3 flex flex-col gap-2 [&>button]:w-full">
                      <Button
                        onClick={() => handleMoveToCart(item)}
                        disabled={item.book.stock <= 0}
                        loading={busyId === item.id}
                      >
                        Move to cart
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => handleRemove(item)}
                        disabled={busyId === item.id}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}