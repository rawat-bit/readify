import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteBook, fetchAdminBooks } from '../../services/adminBookService.js'
import { formatCurrency } from '../../utils/formatCurrency.js'
import SearchBar from '../../components/books/SearchBar.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import Loader from '../../components/common/Loader.jsx'

const PAGE_SIZE = 10

export default function AdminBooks() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [state, setState] = useState({ books: [], total: 0, loading: true, error: '' })
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  function load() {
    setState((prev) => ({ ...prev, loading: true, error: '' }))
    fetchAdminBooks({ search, page, pageSize: PAGE_SIZE })
      .then(({ books, total }) => setState({ books, total, loading: false, error: '' }))
      .catch((err) => setState({ books: [], total: 0, loading: false, error: err.message }))
  }

  useEffect(load, [search, page])

  async function handleDelete(book) {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return
    setBusyId(book.id)
    setActionError('')
    try {
      await deleteBook(book.id)
      load()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const { books, total, loading, error } = state
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Books</h1>
        <Link
          to="/admin/books/add"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Add book
        </Link>
      </div>

      <SearchBar
        id="admin-books-search"
        className="mt-4 max-w-sm"
        onSearch={(term) => {
          setPage(1)
          setSearch(term)
        }}
      />

      {actionError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      )}

      <div className="mt-6">
        {loading && <Loader label="Loading books..." />}
        {error && (
          <div role="alert">
            <EmptyState title="Something went wrong" message={error} />
          </div>
        )}

        {!loading && !error && books.length === 0 && (
          <EmptyState title="No books found" message="Try a different search, or add a new book." />
        )}

        {!loading && !error && books.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {books.map((book) => (
                  <tr key={book.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{book.title}</td>
                    <td className="px-4 py-3 text-slate-600">{book.author}</td>
                    <td className="px-4 py-3">{formatCurrency(book.price)}</td>
                    <td className="px-4 py-3">
                      <span className={book.stock <= 0 ? 'text-red-600' : 'text-slate-700'}>
                        {book.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-3">
                        <Link to={`/admin/books/edit/${book.id}`} className="text-blue-600 underline">
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === book.id}
                          onClick={() => handleDelete(book)}
                          className="text-red-600 underline disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        )}
      </div>
    </div>
  )
}