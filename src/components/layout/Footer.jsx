import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-bold text-white">
          Read<span className="text-blue-500">ify</span>
        </p>
        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap gap-5 text-sm">
            <li>
              <Link to="/" className="hover:text-white">Home</Link>
            </li>
            <li>
              <Link to="/books" className="hover:text-white">Books</Link>
            </li>
            <li>
              <Link to="/categories" className="hover:text-white">Categories</Link>
            </li>
          </ul>
        </nav>
        <p className="text-sm">© {new Date().getFullYear()} Readify. All rights reserved.</p>
      </div>
    </footer>
  )
}