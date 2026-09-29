import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { createOrder } from '../services/orderService.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import {
  validateAddressLine,
  validateCityOrState,
  validateFullName,
  validatePhone,
  validatePincode,
} from '../utils/validators.js'
import FormField from '../components/common/FormField.jsx'
import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import Loader from '../components/common/Loader.jsx'

const emptyForm = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
}

export default function Checkout() {
  const { items, loading, itemCount, subtotal, refresh } = useCart()
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const newErrors = {
      fullName: validateFullName(form.fullName),
      phone: validatePhone(form.phone),
      addressLine1: validateAddressLine(form.addressLine1),
      addressLine2:
        form.addressLine2.trim().length > 150 ? 'Address line 2 is too long.' : '',
      city: validateCityOrState(form.city, 'City'),
      state: validateCityOrState(form.state, 'State'),
      pincode: validatePincode(form.pincode),
    }
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return

    setSubmitError('')
    setSubmitting(true)
    try {
      const orderId = await createOrder(form)
      await refresh() // server ne cart khali kar diya, screen bhi sync karo
      navigate('/orders', { replace: true, state: { placedOrderId: orderId } })
    } catch (err) {
      setSubmitError(err.message)
      setSubmitting(false)
      await refresh() // stock badla ho to cart naye data ke saath dikhe
    }
  }

  if (loading) return <Loader label="Loading checkout..." />

  if (items.length === 0 && !submitting) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <EmptyState
          title="Your cart is empty"
          message="Add some books before checking out."
          action={
            <Link to="/books" className="text-blue-600 underline">
              Browse books
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Checkout</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Shipping information</h2>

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
            id="phone"
            name="phone"
            type="tel"
            label="Mobile number"
            autoComplete="tel-national"
            inputMode="numeric"
            maxLength={10}
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            hint="10-digit Indian mobile number."
          />
          <FormField
            id="addressLine1"
            name="addressLine1"
            label="Address line 1"
            autoComplete="address-line1"
            value={form.addressLine1}
            onChange={handleChange}
            error={errors.addressLine1}
          />
          <FormField
            id="addressLine2"
            name="addressLine2"
            label="Address line 2 (optional)"
            autoComplete="address-line2"
            value={form.addressLine2}
            onChange={handleChange}
            error={errors.addressLine2}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="city"
              name="city"
              label="City"
              autoComplete="address-level2"
              value={form.city}
              onChange={handleChange}
              error={errors.city}
            />
            <FormField
              id="state"
              name="state"
              label="State"
              autoComplete="address-level1"
              value={form.state}
              onChange={handleChange}
              error={errors.state}
            />
          </div>
          <FormField
            id="pincode"
            name="pincode"
            label="PIN code"
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={6}
            value={form.pincode}
            onChange={handleChange}
            error={errors.pincode}
          />

          {submitError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {submitError}{' '}
              <Link to="/cart" className="underline">
                Go to cart
              </Link>
            </p>
          )}

          <Button type="submit" loading={submitting}>
            Place order
          </Button>
        </form>

        <aside
          aria-label="Order summary"
          className="h-fit rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-semibold text-slate-900">Order summary</h2>

          <ul className="mt-4 space-y-3 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="text-slate-700">
                  {item.book.title} × {item.quantity}
                </span>
                <span className="shrink-0 font-medium">
                  {formatCurrency(Number(item.book.price) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-slate-200 pt-3 font-bold text-slate-900">
            <span>Total ({itemCount} items)</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            The final amount is calculated by our server using current prices. Payment is not
            enabled yet, so your order will be placed as pending.
          </p>
        </aside>
      </div>
    </div>
  )
}