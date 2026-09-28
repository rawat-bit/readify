const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export function formatCurrency(amount) {
  return formatter.format(Number(amount) || 0)
}