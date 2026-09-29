import { supabase } from '../lib/supabase.js'

export async function fetchDashboardStats() {
  const [booksCount, ordersCount, pendingCount, revenue] = await Promise.all([
    supabase.from('books').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('orders').select('total_amount').in('status', ['confirmed', 'shipped', 'delivered']),
  ])

  if (booksCount.error || ordersCount.error || pendingCount.error || revenue.error) {
    throw new Error('Could not load dashboard stats.')
  }

  const totalRevenue = (revenue.data ?? []).reduce((sum, row) => sum + Number(row.total_amount), 0)

  return {
    totalBooks: booksCount.count ?? 0,
    totalOrders: ordersCount.count ?? 0,
    pendingOrders: pendingCount.count ?? 0,
    revenue: totalRevenue,
  }
}