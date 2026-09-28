import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { signIn } from '../services/authService.js'
import { validateEmail } from '../utils/validators.js'
import FormField from '../components/common/FormField.jsx'
import Button from '../components/common/Button.jsx'

export default function Login() {
  const { user, isAdmin, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const from = location.state?.from

  // Login hote hi (ya pehle se logged in ho to) role ke hisaab se bhejo
  useEffect(() => {
    if (loading || !user) return
    if (isAdmin) {
      navigate('/admin', { replace: true })
    } else {
      const safeFrom = from && from.startsWith('/') && from !== '/login' ? from : '/'
      navigate(safeFrom, { replace: true })
    }
  }, [loading, user, isAdmin, from, navigate])

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const newErrors = {
      email: validateEmail(form.email),
      password: form.password ? '' : 'Password is required.',
    }
    setErrors(newErrors)
    if (newErrors.email || newErrors.password) return

    setSubmitError('')
    setSubmitting(true)
    try {
      await signIn(form)
      // Success par redirect upar wala useEffect karega
    } catch (err) {
      setSubmitError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Log in to Readify</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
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
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        {submitError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </p>
        )}

        <Button type="submit" loading={submitting}>
          Log in
        </Button>
      </form>

      <div className="mt-6 space-y-1 text-sm text-slate-600">
        <p>
          <Link to="/forgot-password" className="text-blue-600 underline">
            Forgot password?
          </Link>
        </p>
        <p>
          New here?{' '}
          <Link to="/signup" className="text-blue-600 underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}