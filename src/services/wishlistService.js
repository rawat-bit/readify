import { supabase } from '../lib/supabase.js'

export async function fetchWishlist() {
  const { data, error } = await supabase
    .from('wishlist')
    .select('id, book_id, book:books(id, title, author, price, cover_url, stock, rating)')
    .order('created_at', { ascending: false })

  if (error) throw new Error('Could not load your wishlist. Please try again.')
  return (data ?? []).filter((item) => item.book)
}

export async function addToWishlist(bookId) {
  // user_id database khud set karta hai (login wala user)
  const { error } = await supabase.from('wishlist').insert({ book_id: bookId })
  // 23505 = pehle se wishlist mein hai. Ise error nahi maante.
  if (error && error.code !== '23505') {
    throw new Error('Could not update your wishlist. Please try again.')
  }
}

export async function removeFromWishlist(bookId) {
  const { error } = await supabase.from('wishlist').delete().eq('book_id', bookId)
  if (error) throw new Error('Could not update your wishlist. Please try again.')
}