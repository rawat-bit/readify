import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useBooks } from '../hooks/useBooks.js'
import { fetchCategories } from '../services/bookService.js'
import {
  PAGE_SIZE,
  buildSearchParams,
  parseFilters,
} from '../utils/bookFilters.js'
import SearchBar from '../components/books/SearchBar.jsx'
import BookFilter from '../components/books/BookFilter.jsx'
import BookGrid from '../components/books/BookGrid.jsx'
import Pagination from '../components/common/Pagination.jsx'
import Button from '../components/common/Button.jsx'

const CLEARED = {
  category: '',
  minPrice: null,
  maxPrice: null,
  minRating: null,
  sort: 'newest',
}

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])
  const { books, total, loading, error, retry } = useBooks({
    ...filters,
    pageSize: PAGE_SIZE,
  })
  const [categories, setCategories] = useState([])

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  // Filter badalne par hamesha page 1 se shuru
  function updateFilters(changes) {
    setSearchParams(buildSearchParams({ ...filters, page: 1, ...changes }))
  }

  function handlePageChange(page) {
    setSearchParams(buildSearchParams({ ...filters, page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  // Filters badalte hi BookFilter naye sire se bane (URL aur form sync rahein)
  const filterKey = JSON.stringify([
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.minRating,
    filters.sort,
  ])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Books</h1>

      <SearchBar
        id="books-search"
        className="mt-4 max-w-xl"
        value={filters.search}
        onSearch={(search) => updateFilters({ search })}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside>
          <BookFilter
            key={filterKey}
            categories={categories}
            filters={filters}
            onApply={updateFilters}
            onClear={() => updateFilters(CLEARED)}
          />
        </aside>

        <section aria-label="Book results">
          <p className="mb-4 text-sm text-slate-600" aria-live="polite">
            {loading ? 'Loading...' : `${total} ${total === 1 ? 'book' : 'books'} found`}
            {filters.search && !loading && <> for &ldquo;{filters.search}&rdquo;</>}
          </p>

          <BookGrid
            books={books}
            loading={loading}
            error={error}
            onRetry={retry}
            skeletonCount={PAGE_SIZE}
            emptyAction={
              <Button
                variant="secondary"
                onClick={() => updateFilters({ ...CLEARED, search: '' })}
              >
                Clear search and filters
              </Button>
            }
          />

          {!loading && !error && (
            <Pagination
              page={filters.page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </section>
      </div>
    </div>
  )
}