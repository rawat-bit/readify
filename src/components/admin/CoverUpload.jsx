import { useState } from 'react'
import { validateImageFile } from '../../utils/imageValidation.js'
import { uploadBookCover } from '../../services/storageService.js'

export default function CoverUpload({ value, onChange }) {
  const [preview, setPreview] = useState(value || '')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // taaki wahi file dobara select ki ja sake
    if (!file) return

    setError('')
    const check = await validateImageFile(file)
    if (!check.valid) {
      setError(check.error)
      return
    }

    setUploading(true)
    try {
      const { url } = await uploadBookCover(file, check.extension)
      setPreview(url)
      onChange(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <label htmlFor="cover" className="block text-sm font-medium text-slate-700">
        Cover image
      </label>

      {preview && (
        <img
          src={preview}
          alt="Cover preview"
          className="mt-2 h-40 w-28 rounded-lg border border-slate-200 object-cover"
        />
      )}

      <input
        id="cover"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
        disabled={uploading}
        className="mt-2 block text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-slate-200"
      />
      <p className="mt-1 text-xs text-slate-500">JPG, PNG or WEBP. Max 2 MB.</p>

      {uploading && <p className="mt-1 text-sm text-slate-600">Uploading...</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}