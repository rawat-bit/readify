import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 text-center">
      <h1 className="text-5xl font-bold text-slate-900">404</h1>
      <p className="mt-2 text-slate-600">Ye page nahi mila.</p>
      <Link to="/" className="mt-6 inline-block text-blue-600 underline">
        Home par wapas jao
      </Link>
    </div>
  )
}