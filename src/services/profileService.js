import { supabase } from '../lib/supabase.js'

const PROFILE_COLUMNS = 'id, username, full_name, email, role, avatar_url'

export async function getMyProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .single()

  if (error) throw new Error('Could not load your profile.')
  return data
}

export async function updateMyProfile(userId, { username, fullName }) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ username: username.trim(), full_name: fullName.trim() })
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single()

  if (error) {
    if (error.code === '23505') throw new Error('That username is already taken.')
    if (error.code === '23514') {
      throw new Error('Username must be 3-30 characters: letters, numbers and underscore only.')
    }
    throw new Error('Could not update your profile. Please try again.')
  }
  return data
}