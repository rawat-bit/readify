import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBook } from '../../services/adminBookService.js'
import BookForm from '../../components/admin/BookForm.jsx'

export default function AddBook() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  async function handleSubmit(payload) {
    setSubmitting(true)
    setSubmitError('')
    try {
      await createBook(payload)
      navigate('/admin/books', { replace: true })
    } catch (err) {
      setSubmitError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Add book</h1>
      <div className="mt-6">
        <BookForm submitLabel="Add book" onSubmit={handleSubmit} submitting={submitting} submitError={submitError} />
      </div>
    </div>
  )
}