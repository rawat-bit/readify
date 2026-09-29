import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchBookById } from '../../services/bookService.js'
import { updateBook } from '../../services/adminBookService.js'
import BookForm from '../../components/admin/BookForm.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import Loader from '../../components/common/Loader.jsx'

export default function EditBook() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState({ book: null, loading: true, error: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchBookById(id)
      .then((book) => {
        if (!cancelled) setState({ book, loading: false, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setState({ book: null, loading: false, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  async function handleSubmit(payload) {
    setSubmitting(true)
    setSubmitError('')
    try {
      await updateBook(id, payload)
      navigate('/admin/books', { replace: true })
    } catch (err) {
      setSubmitError(err.message)
      setSubmitting(false)
    }
  }

  const { book, loading, error } = state

  if (loading) return <Loader label="Loading book..." />
  if (error) {
    return (
      <div role="alert">
        <EmptyState title="Something went wrong" message={error} />
      </div>
    )
  }
  if (!book) return <EmptyState title="Book not found" message="This book may have been deleted." />

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Edit book</h1>
      <div className="mt-6">
        <BookForm
          initialValues={book}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          submitting={submitting}
          submitError={submitError}
        />
      </div>
    </div>
  )
}