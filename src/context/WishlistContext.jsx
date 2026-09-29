import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import {
  addToWishlist,
  fetchWishlist,
  removeFromWishlist,
} from '../services/wishlistService.js'

export const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [loadedFor, setLoadedFor] = useState(null)

  useEffect(() => {
    if (!userId) {
      setItems([])
      setError('')
      setLoadedFor(null)
      return
    }

    let cancelled = false
    setError('')
    fetchWishlist()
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

  const refresh = useCallback(async () => {
    try {
      setItems(await fetchWishlist())
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  // Kaun kaun si books wishlist mein hain (cards ke heart ke liye)
  const ids = useMemo(() => new Set(items.map((item) => item.book_id)), [items])

  const toggle = useCallback(
    async (bookId) => {
      if (ids.has(bookId)) {
        await removeFromWishlist(bookId)
      } else {
        await addToWishlist(bookId)
      }
      await refresh()
    },
    [ids, refresh],
  )

  const remove = useCallback(
    async (bookId) => {
      await removeFromWishlist(bookId)
      await refresh()
    },
    [refresh],
  )

  const value = useMemo(
    () => ({ items, ids, loading, error, toggle, remove }),
    [items, ids, loading, error, toggle, remove],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}