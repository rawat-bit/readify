import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { fetchHomeData } from '../services/bookService.js'
import { booksSearchPath } from '../utils/bookFilters.js'
import SearchBar from '../components/books/SearchBar.jsx'
import BookGrid from '../components/books/BookGrid.jsx'

const homeGrid = 'grid grid-cols-2 gap-4 lg:grid-cols-4'

const reasons = [
  {
    title: 'Handpicked collection',
    text: 'Books across fiction, self-help, finance, history and more.',
  },
  {
    title: 'Secure accounts',
    text: 'Your profile, cart and orders stay private to you.',
  },
  {
    title: 'Track your orders',
    text: 'See every order and its status in one place.',
  },
]

function Section({ title, linkTo, linkLabel, children }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        {linkTo && (
          <Link to={linkTo} className="text-sm text-blue-600 underline">
            {linkLabel}
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

export default function Home() {
  
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [state, setState] = useState({
    data: { featured: [], newest: [], categories: [] },
    loading: true,
    error: '',
  })

  useEffect(() => {
    let cancelled = false
    fetchHomeData()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: '' })
      })
      .catch((err) => {
        if (!cancelled) {
          setState((prev) => ({ ...prev, loading: false, error: err.message }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const { data, loading, error } = state
  const topCategories = data.categories.slice(0, 6)

  return (
    <>
      {/* 1. Hero + 2. Search */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-4xl font-bold sm:text-5xl">
            Discover Stories That <span className="text-blue-500">Stay With You.</span>
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            Browse, wishlist and order books you will love, all in one place.
          </p>

          <SearchBar
            id="hero-search"
            className="mt-8 max-w-xl"
            placeholder="Search by title or author"
            onSearch={(term) => navigate(booksSearchPath(term))}
          />

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/books"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              Explore Books
            </Link>
            {!authLoading && !user && (
              <Link
                to="/signup"
                className="rounded-lg border border-slate-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
              >
                Create Account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 3. Popular categories */}
      {topCategories.length > 0 && (
        <Section title="Popular categories" linkTo="/categories" linkLabel="All categories">
          <ul className="flex flex-wrap gap-3">
            {topCategories.map((category) => (
              <li key={category.name}>
                <Link
                  to={`/books?category=${encodeURIComponent(category.name)}`}
                  className="inline-block rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:border-blue-500 hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* 4. Featured (top rated) */}
      <Section title="Featured books" linkTo="/books?sort=rating" linkLabel="View all">
        <BookGrid
          books={data.featured}
          loading={loading}
          error={error}
          skeletonCount={4}
          gridClassName={homeGrid}
          emptyTitle="No books yet"
          emptyMessage="New books will show up here soon."
        />
      </Section>

      {/* 6. New arrivals */}
      {!error && (
        <Section title="New arrivals" linkTo="/books" linkLabel="View all">
          <BookGrid
            books={data.newest}
            loading={loading}
            error=""
            skeletonCount={4}
            gridClassName={homeGrid}
            emptyTitle="No books yet"
            emptyMessage="New books will show up here soon."
          />
        </Section>
      )}

      {/* 7. Why Readify */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-bold text-slate-900">Why Readify</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {reasons.map((reason) => (
              <li key={reason.title} className="rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900">{reason.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{reason.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Call to action */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 text-center">
          <h2 className="text-2xl font-bold">Ready to find your next read?</h2>
          <Link
            to="/books"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            Browse all books
          </Link>
        </div>
      </section>
    </>
  )
}