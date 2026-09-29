import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import CartItem from '../components/cart/CartItem.jsx'
import CartSummary from '../components/cart/CartSummary.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import Loader from '../components/common/Loader.jsx'

export default function Cart() {
  const { items, loading, error, itemCount, subtotal, updateQuantity, removeItem } = useCart()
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

  const handleQuantityChange = (item, quantity) =>
    run(item.id, () => updateQuantity(item.id, quantity))
  const handleRemove = (item) => run(item.id, () => removeItem(item.id))

  const canCheckout =
    items.length > 0 &&
    items.every((item) => item.book.stock > 0 && item.quantity <= item.book.stock)

  if (loading) return <Loader label="Loading your cart..." />

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Your cart</h1>

      <div className="mt-6">
        {error && (
          <div role="alert">
            <EmptyState title="Something went wrong" message={error} />
          </div>
        )}

        {!error && items.length === 0 && (
          <EmptyState
            title="Your cart is empty"
            message="Find a book you like and add it to your cart."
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
            <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
              <ul className="space-y-4">
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    busy={busyId === item.id}
                    onQuantityChange={handleQuantityChange}
                    onRemove={handleRemove}
                  />
                ))}
              </ul>
              <CartSummary itemCount={itemCount} subtotal={subtotal} canCheckout={canCheckout} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}