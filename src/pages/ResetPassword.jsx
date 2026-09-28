import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { updatePassword } from '../services/authService.js'
import { validatePassword } from '../utils/validators.js'
import FormField from '../components/common/FormField.jsx'
import Button from '../components/common/Button.jsx'
import Loader from '../components/common/Loader.jsx'

export default function ResetPassword() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <Loader />

  // Email wale link se aane par Supabase khud ek temporary session bana deta hai
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900">Link expired or invalid</h1>
        <p className="mt-3 text-slate-600">
          Please request a new password reset link.
        </p>
        <Link to="/forgot-password" className="mt-4 inline-block text-blue-600 underline">
          Request new link
        </Link>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const validationError = validatePassword(password)
    setError(validationError)
    if (validationError) return

    setSubmitting(true)
    try {
      await updatePassword(password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Set a new password</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField
          id="password"
          name="password"
          type="password"
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={error}
          hint="At least 8 characters, with a letter and a number."
        />
        <Button type="submit" loading={submitting}>
          Update password
        </Button>
      </form>
    </div>
  )
}