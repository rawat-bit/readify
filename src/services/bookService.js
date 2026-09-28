import { supabase } from '../lib/supabase.js'

// List mein description ki zaroorat nahi, isliye data kam aata hai (fast)
const LIST_COLUMNS = 'id, title, author, price, category, cover_url, stock, rating'
const DETAIL_COLUMNS =
  'id, title, author, description, price, category, isbn, cover_url, stock, rating'

const SORTS = {
  newest: { column: 'created_at', ascending: false },
  price_asc: { column: 'price', ascending: true },
  price_desc: { column: 'price', ascending: false },
  rating: { column: 'rating', ascending: false },
  title: { column: 'title', ascending: true },
}

// Search text se woh characters hata do jo query ko bigaad sakte hain
function sanitizeSearch(text) {
  return text
    .replace(/[^\p{L}\p{N}\s'.-]/gu, '')
    .trim()
    .slice(0, 50)
}

export async function fetchBooks({
  search = '',
  category = '',
  minPrice = null,
  maxPrice = null,
  minRating = null,
  sort = 'newest',
  page = 1,
  pageSize = 12,
} = {}) {
  let query = supabase.from('books').select(LIST_COLUMNS, { count: 'exact' })

  const term = sanitizeSearch(search)
  if (term) query = query.or(`title.ilike.%${term}%,author.ilike.%${term}%`)
  if (category) query = query.eq('category', category)
  if (minPrice !== null) query = query.gte('price', minPrice)
  if (maxPrice !== null) query = query.lte('price', maxPrice)
  if (minRating !== null) query = query.gte('rating', minRating)

  const order = SORTS[sort] || SORTS.newest
  query = query
    .order(order.column, { ascending: order.ascending, nullsFirst: false })
    .order('id') // same value wali books ka order stable rahe

  const from = (page - 1) * pageSize
  query = query.range(from, from + pageSize - 1)

  const { data, error, count } = await query
  if (error) throw new Error('Could not load books. Please try again.')
  return { books: data ?? [], total: count ?? 0 }
}

export async function fetchBookById(id) {
  const { data, error } = await supabase
    .from('books')
    .select(DETAIL_COLUMNS)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    // 22P02 = galat format ki id (jaise /books/abc). Ise "not found" maano.
    if (error.code === '22P02') return null
    throw new Error('Could not load this book. Please try again.')
  }
  return data
}

// Har category kitni books mein hai (sabse zyada wali pehle)
export async function fetchCategories() {
  const { data, error } = await supabase
    .from('books')
    .select('category')
    .not('category', 'is', null)
    .limit(1000)

  if (error) throw new Error('Could not load categories. Please try again.')

  const counts = new Map()
  for (const row of data) {
    counts.set(row.category, (counts.get(row.category) || 0) + 1)
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export async function fetchHomeData() {
  const [featured, newest, categories] = await Promise.all([
    supabase
      .from('books')
      .select(LIST_COLUMNS)
      .order('rating', { ascending: false, nullsFirst: false })
      .limit(4),
    supabase
      .from('books')
      .select(LIST_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(4),
    fetchCategories(),
  ])

  if (featured.error || newest.error) {
    throw new Error('Could not load books. Please try again.')
  }
  return {
    featured: featured.data ?? [],
    newest: newest.data ?? [],
    categories,
  }
}