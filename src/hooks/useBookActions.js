import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth.js'
import { useCart } from './useCart.js'
import { useWishlist } from './useWishlist.js'

export function useBookActions(book) {
  const { user } = useAuth()
  const { addItem } = useCart()
  const { ids, toggle } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()

  const [cartState, setCartState] = useState({ adding: false, added: false, error: '' })
  const [wishlistState, setWishlistState] = useState({ busy: false, error: '' })

  function goToLogin() {
    navigate('/login', { state: { from: location.pathname + location.search } })
  }

  async function handleAddToCart(quantity = 1) {
    if (!user) return goToLogin()
    setCartState({ adding: true, added: false, error: '' })
    try {
      await addItem(book.id, quantity)
      setCartState({ adding: false, added: true, error: '' })
    } catch (err) {
      setCartState({ adding: false, added: false, error: err.message })
    }
  }

  async function handleToggleWishlist() {
    if (!user) return goToLogin()
    setWishlistState({ busy: true, error: '' })
    try {
      await toggle(book.id)
      setWishlistState({ busy: false, error: '' })
    } catch (err) {
      setWishlistState({ busy: false, error: err.message })
    }
  }

  return {
    inWishlist: ids.has(book.id),
    inStock: book.stock > 0,
    cartState,
    wishlistState,
    handleAddToCart,
    handleToggleWishlist,
  }
}