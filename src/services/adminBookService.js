import { supabase } from '../lib/supabase.js'

const ADMIN_COLUMNS =
  'id, title, author, description, price, category, isbn, cover_url, stock, rating, created_at'

function friendlyBookError(error) {
  if (error.code === '23505') return 'A book with this ISBN already exists.'
  if (error.code === '23514') return 'Please check the values you entered (price, stock, ISBN format).'
  if (error.code === '42501') return 'You do not have permission to do this.'
  return 'Could not save the book. Please try again.'
}

export async function fetchAdminBooks({ search = '', page = 1, pageSize = 10 } = {}) {
  let query = supabase.from('books').select(ADMIN_COLUMNS, { count: 'exact' })

  const term = search.trim().slice(0, 50)
  if (term) query = query.or(`title.ilike.%${term}%,author.ilike.%${term}%`)

  query = query.order('created_at', { ascending: false })
  const from = (page - 1) * pageSize
  query = query.range(from, from + pageSize - 1)

  const { data, error, count } = await query
  if (error) throw new Error('Could not load books.')
  return { books: data ?? [], total: count ?? 0 }
}

export async function createBook(payload) {
  const { data, error } = await supabase.from('books').insert(payload).select(ADMIN_COLUMNS).single()
  if (error) throw new Error(friendlyBookError(error))
  return data
}

export async function updateBook(id, payload) {
  const { data, error } = await supabase
    .from('books')
    .update(payload)
    .eq('id', id)
    .select(ADMIN_COLUMNS)
    .single()
  if (error) throw new Error(friendlyBookError(error))
  return data
}

export async function deleteBook(id) {
  const { error } = await supabase.from('books').delete().eq('id', id)
  if (error) {
    if (error.code === '23503') {
      throw new Error('This book has existing orders and cannot be deleted. Set its stock to 0 instead.')
    }
    throw new Error('Could not delete the book.')
  }
}