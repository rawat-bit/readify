import { supabase } from '../lib/supabase.js'

const ORDER_COLUMNS = `id, total_amount, status, shipping_address, created_at,
  profile:profiles(username, email),
  order_items(id, quantity, price, book:books(id, title))`

// Database trigger (Phase 4) bhi yahi rules force karta hai; ye sirf UI ke liye hai
const ALLOWED_NEXT = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

export function nextStatuses(current) {
  return ALLOWED_NEXT[current] ?? []
}

export async function fetchAllOrders({ status = '', page = 1, pageSize = 10 } = {}) {
  let query = supabase.from('orders').select(ORDER_COLUMNS, { count: 'exact' })
  if (status) query = query.eq('status', status)

  query = query.order('created_at', { ascending: false })
  const from = (page - 1) * pageSize
  query = query.range(from, from + pageSize - 1)

  const { data, error, count } = await query
  if (error) throw new Error('Could not load orders.')
  return { orders: data ?? [], total: count ?? 0 }
}

export async function updateOrderStatus(orderId, status) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId)
  if (error) {
    if (error.code === 'P0001' || (error.message || '').includes('Invalid order status')) {
      throw new Error('This status change is not allowed.')
    }
    throw new Error('Could not update the order status.')
  }
}