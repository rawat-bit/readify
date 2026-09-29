import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { updateMyProfile } from '../services/profileService.js'
import { validateFullName, validateUsername } from '../utils/validators.js'
import FormField from '../components/common/FormField.jsx'
import Button from '../components/common/Button.jsx'

export default function Profile() {
  const { user, profile, setProfile, logout } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: profile?.username ?? '',
    fullName: profile?.full_name ?? '',
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)

  if (!profile) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <p role="alert" className="text-red-700">
          Could not load your profile. Please refresh the page.
        </p>
      </div>
    )
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const newErrors = {
      username: validateUsername(form.username),
      fullName: validateFullName(form.fullName),
    }
    setErrors(newErrors)
    if (newErrors.username || newErrors.fullName) return

    setSaving(true)
    setMessage({ type: '', text: '' })
    try {
      const updated = await updateMyProfile(user.id, form)
      setProfile(updated)
      setMessage({ type: 'success', text: 'Profile updated.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Your profile</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField
          id="email"
          label="Email"
          value={profile.email ?? user.email ?? ''}
          readOnly
          disabled
        />
        <FormField
          id="username"
          name="username"
          label="Username"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
        />
        <FormField
          id="fullName"
          name="fullName"
          label="Full name"
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
        />

        {message.text && (
          <p
            role={message.type === 'error' ? 'alert' : 'status'}
            className={`rounded-lg px-3 py-2 text-sm ${
              message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
            }`}
          >
            {message.text}
          </p>
        )}

        <div className="flex gap-3">
          <Button type="submit" loading={saving}>
            Save changes
          </Button>
          <Button type="button" variant="secondary" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </form>
            <p className="mt-8 text-sm">
        <Link to="/orders" className="text-blue-600 underline">
          View my order history
        </Link>
      </p>
    </div>
  )
}