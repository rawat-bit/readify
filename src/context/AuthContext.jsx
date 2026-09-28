import { createContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { getMyProfile } from '../services/profileService.js'
import { signOut } from '../services/authService.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [profileError, setProfileError] = useState(false)
  const [sessionLoading, setSessionLoading] = useState(true)

  const user = session?.user ?? null
  const userId = user?.id ?? null

  // 1) Session sunna: login, logout, token refresh sab yahin pakde jaate hain
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setSessionLoading(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  // 2) User badalte hi uska profile (aur role) database se laao
  useEffect(() => {
    if (!userId) {
      setProfile(null)
      setProfileError(false)
      return
    }

    let cancelled = false
    setProfileError(false)

    getMyProfile(userId)
      .then((data) => {
        if (!cancelled) setProfile(data)
      })
      .catch(() => {
        if (!cancelled) setProfileError(true)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  // Session ya profile abhi aa raha hai to loading = true
  const loading =
    sessionLoading || (!!userId && profile?.id !== userId && !profileError)

  // Sirf UI dikhane ke liye. Asli security database RLS deta hai.
  const isAdmin = profile?.role === 'admin'

  const value = useMemo(
    () => ({
      user,
      profile,
      setProfile,
      isAdmin,
      loading,
      profileError,
      logout: signOut,
    }),
    [user, profile, isAdmin, loading, profileError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}