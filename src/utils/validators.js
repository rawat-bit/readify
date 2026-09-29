// Username ka rule database ke rule (Phase 3) jaisa hi hai
const USERNAME_REGEX = /^[A-Za-z0-9_]{3,30}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Har function error message return karta hai. Khali string ('') = sab theek.

export function validateEmail(email) {
  const value = email.trim()
  if (!value) return 'Email is required.'
  if (!EMAIL_REGEX.test(value)) return 'Enter a valid email address.'
  return ''
}

export function validatePassword(password) {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Password must be at least 8 characters.'
  if (password.length > 72) return 'Password must be 72 characters or fewer.'
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number.'
  }
  return ''
}

export function validateUsername(username) {
  const value = username.trim()
  if (!value) return 'Username is required.'
  if (!USERNAME_REGEX.test(value)) {
    return 'Username must be 3-30 characters: letters, numbers and underscore only.'
  }
  return ''
}

export function validateFullName(fullName) {
  const value = fullName.trim()
  if (!value) return 'Full name is required.'
  if (value.length < 2 || value.length > 80) {
    return 'Full name must be between 2 and 80 characters.'
  }
  return ''
}

export function validatePhone(phone) {
  const value = phone.trim()
  if (!value) return 'Mobile number is required.'
  if (!/^[6-9][0-9]{9}$/.test(value)) return 'Enter a valid 10-digit mobile number.'
  return ''
}

export function validatePincode(pincode) {
  const value = pincode.trim()
  if (!value) return 'PIN code is required.'
  if (!/^[1-9][0-9]{5}$/.test(value)) return 'Enter a valid 6-digit PIN code.'
  return ''
}

export function validateAddressLine(value) {
  const text = value.trim()
  if (!text) return 'Address is required.'
  if (text.length < 5 || text.length > 150) return 'Address must be 5-150 characters.'
  return ''
}

export function validateCityOrState(value, label) {
  const text = value.trim()
  if (!text) return `${label} is required.`
  if (text.length < 2 || text.length > 60) return `${label} must be 2-60 characters.`
  return ''
}
export function validateBookTitle(value) {
  const text = value.trim()
  if (!text) return 'Title is required.'
  if (text.length > 200) return 'Title is too long.'
  return ''
}

export function validateBookAuthor(value) {
  const text = value.trim()
  if (!text) return 'Author is required.'
  if (text.length > 150) return 'Author is too long.'
  return ''
}

export function validatePrice(value) {
  if (value === '' || value === null) return 'Price is required.'
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return 'Price must be 0 or more.'
  return ''
}

export function validateStock(value) {
  if (value === '' || value === null) return 'Stock is required.'
  const number = Number(value)
  if (!Number.isInteger(number) || number < 0) return 'Stock must be a whole number, 0 or more.'
  return ''
}

export function validateIsbn(value) {
  const text = value.trim()
  if (!text) return '' // optional field
  if (!/^([0-9]{10}|[0-9]{9}X|[0-9]{13})$/.test(text)) {
    return 'ISBN must be 10 or 13 digits (or 9 digits + X).'
  }
  return ''
}