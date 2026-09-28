import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchCategories } from '../services/bookService.js'
import EmptyState from '../components/common/EmptyState.jsx'
import Loader from '../components/common/Loader.jsx'

export default function Categories() {
  const [state, setState] = useState({ categories: [], loading: true, error: '' })

  useEffect(() => {
    let cancelled = false
    fetchCategories()
      .then((categories) => {
        if (!cancelled) setState({ categories, loading: false, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setState({ categories: [], loading: false, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const { categories, loading, error } = state

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Categories</h1>

      <div className="mt-6">
        {loading && <Loader label="Loading categories..." />}

        {error && (
          <div role="alert">
            <EmptyState title="Something went wrong" message={error} />
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <EmptyState title="No categories yet" message="Categories will appear once books are added." />
        )}

        {!loading && !error && categories.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.name}>
                <Link
                  to={`/books?category=${encodeURIComponent(category.name)}`}
                  className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-500 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span className="block text-lg font-semibold text-slate-900">
                    {category.name}
                  </span>
                  <span className="mt-1 block text-sm text-slate-600">
                    {category.count} {category.count === 1 ? 'book' : 'books'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}