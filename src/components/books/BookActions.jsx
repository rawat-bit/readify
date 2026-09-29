import { Link } from 'react-router-dom'
import { useBookActions } from '../../hooks/useBookActions.js'
import Button from '../common/Button.jsx'
import WishlistButton from './WishlistButton.jsx'

export default function BookActions({ book }) {
  const { inWishlist, inStock, cartState, wishlistState, handleAddToCart, handleToggleWishlist } =
    useBookActions(book)

  return (
    <div className="mt-3">
      <div className="flex items-center gap-2">
        <div className="flex-1 [&>button]:w-full">
          <Button
            onClick={() => handleAddToCart(1)}
            disabled={!inStock}
            loading={cartState.adding}
          >
            {inStock ? 'Add to cart' : 'Out of stock'}
          </Button>
        </div>
        <WishlistButton
          title={book.title}
          inWishlist={inWishlist}
          busy={wishlistState.busy}
          onToggle={handleToggleWishlist}
        />
      </div>

      {cartState.added && (
        <p role="status" className="mt-2 text-xs text-green-700">
          Added to cart.{' '}
          <Link to="/cart" className="underline">
            View cart
          </Link>
        </p>
      )}
      {(cartState.error || wishlistState.error) && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {cartState.error || wishlistState.error}
        </p>
      )}
    </div>
  )
}