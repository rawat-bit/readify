// Hamare functions (add_to_cart, create_order) apne safe messages 'P0001' code ke saath bhejte hain.
export function apiErrorMessage(error, fallback) {
  if (error?.code === 'P0001' && error.message) return error.message

  const message = (error?.message || '').toLowerCase()
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Network problem. Check your internet and try again.'
  }
  return fallback
}