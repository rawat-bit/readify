import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import {
  addToCart,
  fetchCart,
  removeCartItem,
  updateCartQuantity,
} from '../services/cartService.js'

export const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [loadedFor, setLoadedFor] = useState(null)

  // User badalte hi uska cart laao
  useEffect(() => {
    if (!userId) {
      setItems([])
      setError('')
      setLoadedFor(null)
      return
    }

    let cancelled = false
    setError('')
    fetchCart()
      .then((data) => {
        if (!cancelled) setItems(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoadedFor(userId)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const loading = !!userId && loadedFor !== userId

  // Har badlav ke baad database se dobara laate hain, taaki screen hamesha sahi rahe
  const refresh = useCallback(async () => {
    try {
      setItems(await fetchCart())
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const addItem = useCallback(
    async (bookId, quantity = 1) => {
      await addToCart(bookId, quantity)
      await refresh()
    },
    [refresh],
  )

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      await updateCartQuantity(itemId, quantity)
      await refresh()
    },
    [refresh],
  )

  const removeItem = useCallback(
    async (itemId) => {
      await removeCartItem(itemId)
      await refresh()
    },
    [refresh],
  )

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  // Sirf dikhane ke liye. Asli total order banate waqt server nikalta hai.
  const subtotal = useMemo(
    () =>
      Math.round(
        items.reduce((sum, item) => sum + Number(item.book.price) * item.quantity, 0) * 100,
      ) / 100,
    [items],
  )

  const value = useMemo(
    () => ({ items, loading, error, itemCount, subtotal, addItem, updateQuantity, removeItem, refresh }),
    [items, loading, error, itemCount, subtotal, addItem, updateQuantity, removeItem, refresh],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}