export const PAGE_SIZE = 12

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'title', label: 'Title: A-Z' },
]

const SORT_VALUES = SORT_OPTIONS.map((option) => option.value)

function toNonNegativeNumber(value) {
  if (value === null || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

// URL se aayi values par bharosa nahi karte. Sab check hoti hain.
export function parseFilters(params) {
  const rating = toNonNegativeNumber(params.get('rating'))
  const page = parseInt(params.get('page') || '1', 10)
  const sort = params.get('sort')

  return {
    search: (params.get('q') || '').slice(0, 50),
    category: (params.get('category') || '').slice(0, 60),
    minPrice: toNonNegativeNumber(params.get('min')),
    maxPrice: toNonNegativeNumber(params.get('max')),
    minRating: rating !== null && rating <= 5 ? rating : null,
    sort: SORT_VALUES.includes(sort) ? sort : 'newest',
    page: Number.isFinite(page) && page >= 1 && page <= 1000 ? page : 1,
  }
}

export function buildSearchParams(filters) {
  const params = new URLSearchParams()
  if (filters.search) params.set('q', filters.search)
  if (filters.category) params.set('category', filters.category)
  if (filters.minPrice !== null) params.set('min', String(filters.minPrice))
  if (filters.maxPrice !== null) params.set('max', String(filters.maxPrice))
  if (filters.minRating !== null) params.set('rating', String(filters.minRating))
  if (filters.sort !== 'newest') params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

export function booksSearchPath(term) {
  return term ? `/books?q=${encodeURIComponent(term)}` : '/books'
}