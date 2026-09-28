export default function StockStatus({ stock }) {
  if (stock <= 0) {
    return <span className="text-sm font-medium text-red-600">Out of stock</span>
  }
  if (stock <= 5) {
    return <span className="text-sm font-medium text-amber-600">Only {stock} left</span>
  }
  return <span className="text-sm font-medium text-green-700">In stock</span>
}