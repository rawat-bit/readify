import { supabase } from '../lib/supabase.js'
import { apiErrorMessage } from '../utils/apiErrors.js'

const BOOK_FIELDS = 'id, title, author, price, cover_url, stock'

export async function fetchCart() {
  const { data, error } = await supabase
    .from('cart_items')
    .select(`id, quantity, book:books(${BOOK_FIELDS})`)
    .order('created_at', { ascending: true })

  if (error) throw new Error('Could not load your cart. Please try again.')
  return (data ?? []).filter((item) => item.book)
}

export async function addToCart(bookId, quantity = 1) {
  const { error } = await supabase.rpc('add_to_cart', {
    p_book_id: bookId,
    p_quantity: quantity,
  })
  if (error) throw new Error(apiErrorMessage(error, 'Could not add this book to your cart.'))
}

export async function updateCartQuantity(itemId, quantity) {
  const { error } = await supabase
    .from('cart_items')
    .update({ quantity })
    .eq('id', itemId)

  if (error) {
    if (error.code === '23514') throw new Error('Quantity must be between 1 and 20.')
    throw new Error('Could not update the quantity. Please try again.')
  }
}

export async function removeCartItem(itemId) {
  const { error } = await supabase.from('cart_items').delete().eq('id', itemId)
  if (error) throw new Error('Could not remove this item. Please try again.')
}