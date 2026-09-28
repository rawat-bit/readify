import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sendPasswordReset } from '../services/authService.js'
import { validateEmail } from '../utils/validators.js'
import FormField from '../components/common/FormField.jsx'
import Button from '../components/common/Button.jsx'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const validationError = validateEmail(email)
    setError(validationError)
    if (validationError) return

    setSubmitting(true)
    try {
      await sendPasswordReset(email)
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900">Check your email</h1>
        {/* Jaan-boojh kar same message: isse pata nahi chalta ki email registered hai ya nahi */}
        <p className="mt-3 text-slate-600">
          If an account exists for that email, we sent a password reset link.
        </p>
        <Link to="/login" className="mt-4 inline-block text-blue-600 underline">
          Back to login
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Reset your password</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
        <Button type="submit" loading={submitting}>
          Send reset link
        </Button>
      </form>
    </div>
  )
}