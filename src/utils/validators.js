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