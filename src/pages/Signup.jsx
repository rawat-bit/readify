import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { signUp } from '../services/authService.js'
import {
  validateEmail,
  validateFullName,
  validatePassword,
  validateUsername,
} from '../utils/validators.js'
import FormField from '../components/common/FormField.jsx'
import Button from '../components/common/Button.jsx'

export default function Signup() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', fullName: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  // Signup ke baad (ya pehle se logged in ho to) home par bhejo
  useEffect(() => {
    if (!loading && user) navigate('/', { replace: true })
  }, [loading, user, navigate])

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const newErrors = {
      username: validateUsername(form.username),
      fullName: validateFullName(form.fullName),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
    }
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return

    setSubmitError('')
    setSubmitting(true)
    try {
      const result = await signUp(form)
      if (result.needsEmailConfirmation) {
        setNeedsConfirmation(true)
      }
      setSubmitting(false)
    } catch (err) {
      setSubmitError(err.message)
      setSubmitting(false)
    }
  }

  if (needsConfirmation) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900">Check your email</h1>
        <p className="mt-3 text-slate-600">
          We sent a confirmation link to your email. Confirm it, then{' '}
          <Link to="/login" className="text-blue-600 underline">
            log in
          </Link>
          .
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField
          id="username"
          name="username"
          label="Username"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
          hint="3-30 characters: letters, numbers, underscore."
        />
        <FormField
          id="fullName"
          name="fullName"
          label="Full name"
          autoComplete="name"
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
        />
        <FormField
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <FormField
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          hint="At least 8 characters, with a letter and a number."
        />

        {submitError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </p>
        )}

        <Button type="submit" loading={submitting}>
          Sign up
        </Button>
      </form>

      <p className="mt-6 text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600 underline">
          Log in
        </Link>
      </p>
    </div>
  )
}