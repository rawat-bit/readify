import { useState } from 'react'
import {
  validateBookAuthor,
  validateBookTitle,
  validateIsbn,
  validatePrice,
  validateStock,
} from '../../utils/validators.js'
import FormField from '../common/FormField.jsx'
import Button from '../common/Button.jsx'
import CoverUpload from './CoverUpload.jsx'

const fieldClass =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

export default function BookForm({ initialValues, submitLabel, onSubmit, submitting, submitError }) {
  const [form, setForm] = useState({
    title: initialValues?.title ?? '',
    author: initialValues?.author ?? '',
    description: initialValues?.description ?? '',
    price: initialValues?.price ?? '',
    category: initialValues?.category ?? '',
    isbn: initialValues?.isbn ?? '',
    stock: initialValues?.stock ?? 0,
    cover_url: initialValues?.cover_url ?? '',
  })
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const newErrors = {
      title: validateBookTitle(form.title),
      author: validateBookAuthor(form.author),
      price: validatePrice(form.price),
      stock: validateStock(form.stock),
      isbn: validateIsbn(form.isbn),
    }
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return

    onSubmit({
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      category: form.category.trim() || null,
      isbn: form.isbn.trim() || null,
      stock: Number(form.stock),
      cover_url: form.cover_url || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-2xl space-y-4">
      <FormField id="title" name="title" label="Title" value={form.title} onChange={handleChange} error={errors.title} />
      <FormField id="author" name="author" label="Author" value={form.author} onChange={handleChange} error={errors.author} />

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          className={fieldClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="price" name="price" type="number" min="0" step="0.01" label="Price (₹)" value={form.price} onChange={handleChange} error={errors.price} />
        <FormField id="stock" name="stock" type="number" min="0" step="1" label="Stock" value={form.stock} onChange={handleChange} error={errors.stock} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="category" name="category" label="Category" value={form.category} onChange={handleChange} />
        <FormField
          id="isbn"
          name="isbn"
          label="ISBN (optional)"
          value={form.isbn}
          onChange={handleChange}
          error={errors.isbn}
          hint="10 or 13 digits, no hyphens."
        />
      </div>

      <CoverUpload value={form.cover_url} onChange={(url) => setForm((prev) => ({ ...prev, cover_url: url }))} />

      {submitError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </p>
      )}

      <Button type="submit" loading={submitting}>
        {submitLabel}
      </Button>
    </form>
  )
}