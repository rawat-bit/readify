import { supabase } from '../lib/supabase.js'
import { apiErrorMessage } from '../utils/apiErrors.js'

// Price, total, stock, user id: kuch bhi browser se nahi jaata.
// Server (database function) sab khud nikalta hai.
export async function createOrder(shipping) {
  const { data, error } = await supabase.rpc('create_order', {
    p_shipping: {
      full_name: shipping.fullName,
      phone: shipping.phone,
      address_line1: shipping.addressLine1,
      address_line2: shipping.addressLine2,
      city: shipping.city,
      state: shipping.state,
      pincode: shipping.pincode,
    },
  })

  if (error) throw new Error(apiErrorMessage(error, 'Could not place your order. Please try again.'))
  return data // naye order ki id
}

export async function fetchMyOrders({ page = 1, pageSize = 10 } = {}) {
  const from = (page - 1) * pageSize

  const { data, error, count } = await supabase
    .from('orders')
    .select(
      `id, total_amount, status, shipping_address, created_at,
       order_items(id, quantity, price, book:books(id, title, author))`,
      { count: 'exact' },
    )
    .order('created_at', { ascending: false })
    .range(from, from + pageSize - 1)

  if (error) throw new Error('Could not load your orders. Please try again.')
  return { orders: data ?? [], total: count ?? 0 }
}