import { supabase } from '../lib/supabase.js'

// Supabase ke technical errors ko simple messages mein badalta hai
function toFriendlyError(error) {
  const message = (error?.message || '').toLowerCase()
  const code = error?.code || ''

  if (code === 'invalid_credentials' || message.includes('invalid login')) {
    return 'Incorrect email or password.'
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'Please confirm your email first. Check your inbox.'
  }
  if (message.includes('database error saving new user')) {
    // Aksar iska matlab: username pehle se kisi ne le liya hai
    return 'This username is already taken or invalid. Please try another.'
  }
  if (code === 'weak_password') {
    return 'Password is too weak. Use at least 8 characters with letters and numbers.'
  }
  if (code === 'over_email_send_rate_limit' || message.includes('rate limit')) {
    return 'Too many attempts. Please wait a few minutes and try again.'
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Network problem. Check your internet and try again.'
  }
  return 'Something went wrong. Please try again.'
}

export async function signUp({ email, password, username, fullName }) {
  // NOTE: yahan role bheja hi nahi jata. Database trigger hamesha 'user' banata hai.
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { username: username.trim(), full_name: fullName.trim() },
    },
  })
  if (error) throw new Error(toFriendlyError(error))
  // Email confirmation ON ho to session nahi milta
  return { needsEmailConfirmation: !data.session }
}

export async function signIn({ email, password }) {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw new Error(toFriendlyError(error))
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error('Could not log out. Please try again.')
}

export async function sendPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw new Error(toFriendlyError(error))
}

export async function updatePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw new Error(toFriendlyError(error))
}