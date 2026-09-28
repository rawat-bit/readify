import { useState } from 'react'
import { SORT_OPTIONS } from '../../utils/bookFilters.js'
import Button from '../common/Button.jsx'

const RATING_OPTIONS = [
  { value: '', label: 'Any rating' },
  { value: '4', label: '4 stars & up' },
  { value: '3', label: '3 stars & up' },
  { value: '2', label: '2 stars & up' },
]

const fieldClass =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

export default function BookFilter({ categories, filters, onApply, onClear }) {
  const [draft, setDraft] = useState({
    category: filters.category,
    minPrice: filters.minPrice ?? '',
    maxPrice: filters.maxPrice ?? '',
    minRating: filters.minRating === null ? '' : String(filters.minRating),
    sort: filters.sort,
  })
  const [error, setError] = useState('')

  function handleChange(e) {
    setDraft((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const min = draft.minPrice === '' ? null : Number(draft.minPrice)
    const max = draft.maxPrice === '' ? null : Number(draft.maxPrice)

    const invalid = (n) => n !== null && (!Number.isFinite(n) || n < 0)
    if (invalid(min) || invalid(max)) {
      setError('Prices must be 0 or more.')
      return
    }
    if (min !== null && max !== null && min > max) {
      setError('Minimum price cannot be more than maximum price.')
      return
    }

    setError('')
    onApply({
      category: draft.category,
      minPrice: min,
      maxPrice: max,
      minRating: draft.minRating === '' ? null : Number(draft.minRating),
      sort: draft.sort,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Filter books"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-4"
    >
      <div>
        <label htmlFor="filter-category" className="block text-sm font-medium text-slate-700">
          Category
        </label>
        <select
          id="filter-category"
          name="category"
          value={draft.category}
          onChange={handleChange}
          className={fieldClass}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.name} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="filter-min" className="block text-sm font-medium text-slate-700">
            Min price (₹)
          </label>
          <input
            id="filter-min"
            name="minPrice"
            type="number"
            min="0"
            inputMode="numeric"
            value={draft.minPrice}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="filter-max" className="block text-sm font-medium text-slate-700">
            Max price (₹)
          </label>
          <input
            id="filter-max"
            name="maxPrice"
            type="number"
            min="0"
            inputMode="numeric"
            value={draft.maxPrice}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="filter-rating" className="block text-sm font-medium text-slate-700">
          Rating
        </label>
        <select
          id="filter-rating"
          name="minRating"
          value={draft.minRating}
          onChange={handleChange}
          className={fieldClass}
        >
          {RATING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-sort" className="block text-sm font-medium text-slate-700">
          Sort by
        </label>
        <select
          id="filter-sort"
          name="sort"
          value={draft.sort}
          onChange={handleChange}
          className={fieldClass}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit">Apply</Button>
        <Button type="button" variant="secondary" onClick={onClear}>
          Clear
        </Button>
      </div>
    </form>
  )
}