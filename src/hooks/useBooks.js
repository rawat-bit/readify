import { useEffect, useState } from 'react'
import { fetchBooks } from '../services/bookService.js'

export function useBooks(params) {
  const key = JSON.stringify(params)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({
    books: [],
    total: 0,
    loading: true,
    error: '',
  })

  useEffect(() => {
    let cancelled = false
    setState((prev) => ({ ...prev, loading: true, error: '' }))

    fetchBooks(JSON.parse(key))
      .then(({ books, total }) => {
        if (!cancelled) setState({ books, total, loading: false, error: '' })
      })
      .catch((err) => {
        if (!cancelled) {
          setState({ books: [], total: 0, loading: false, error: err.message })
        }
      })

    // Purani request ka jawab naye filter ko overwrite na kare
    return () => {
      cancelled = true
    }
  }, [key, attempt])

  return { ...state, retry: () => setAttempt((n) => n + 1) }
}