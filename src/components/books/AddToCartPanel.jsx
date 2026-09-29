import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBookActions } from '../../hooks/useBookActions.js'
import Button from '../common/Button.jsx'
import WishlistButton from './WishlistButton.jsx'

export default function AddToCartPanel({ book }) {
  const { inWishlist, inStock, cartState, wishlistState, handleAddToCart, handleToggleWishlist } =
    useBookActions(book)
  const [quantity, setQuantity] = useState(1)

  const maxQuantity = Math.min(book.stock, 20)

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end gap-3">
        {inStock && (
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-slate-700">
              Quantity
            </label>
            <select
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: maxQuantity }, (_, index) => index + 1).map((number) => (
                <option key={number} value={number}>
                  {number}
                </option>
              ))}
            </select>
          </div>
        )}

        <Button
          onClick={() => handleAddToCart(quantity)}
          disabled={!inStock}
          loading={cartState.adding}
        >
          {inStock ? 'Add to cart' : 'Out of stock'}
        </Button>

        <WishlistButton
          title={book.title}
          inWishlist={inWishlist}
          busy={wishlistState.busy}
          onToggle={handleToggleWishlist}
          showLabel
        />
      </div>

      {cartState.added && (
        <p role="status" className="mt-3 text-sm text-green-700">
          Added to cart.{' '}
          <Link to="/cart" className="underline">
            View cart
          </Link>
        </p>
      )}
      {(cartState.error || wishlistState.error) && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {cartState.error || wishlistState.error}
        </p>
      )}
    </div>
  )
}