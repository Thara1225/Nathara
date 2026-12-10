import { useEffect, useState } from 'react'
import { AuthContext } from './auth'
import { getSupabaseClient, supabaseConfigured } from '../lib/supabase'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [supabaseClient, setSupabaseClient] = useState(null)
  const [loading, setLoading] = useState(supabaseConfigured)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let subscription
    const initializeAuth = async () => {
      const client = await getSupabaseClient()
      if (!active || !client) {
        setLoading(false)
        return
      }

      setSupabaseClient(client)
      const { data: { subscription: authSubscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
        if (!active) return
        setSession(nextSession)
        setLoading(false)
        setError('')
      })
      subscription = authSubscription

      const { data, error: sessionError } = await client.auth.getSession()
      if (!active) return
      if (sessionError) setError(sessionError.message)
      setSession(data.session)
      setLoading(false)
    }

    initializeAuth().catch((sessionError) => {
      if (!active) return
      setError(sessionError instanceof Error ? sessionError.message : 'Your account session could not be loaded.')
      setLoading(false)
    })

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])

  const signIn = async (email, password) => {
    const client = await getSupabaseClient()
    if (!client) throw new Error('Email accounts are not configured yet.')
    const { data, error: signInError } = await client.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError(signInError.message)
      throw signInError
    }
    setError('')
    return data
  }

  const signUp = async (email, password) => {
    const client = await getSupabaseClient()
    if (!client) throw new Error('Email accounts are not configured yet.')
    const { data, error: signUpError } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/account` },
    })
    if (signUpError) {
      setError(signUpError.message)
      throw signUpError
    }
    setError('')
    return data
  }

  const signOut = async () => {
    const client = await getSupabaseClient()
    if (!client) throw new Error('Email accounts are not configured yet.')
    const { error: signOutError } = await client.auth.signOut()
    if (signOutError) {
      setError(signOutError.message)
      throw signOutError
    }
    setError('')
  }

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null,
      session,
      supabaseClient,
      loading,
      error,
      configured: supabaseConfigured,
      signIn,
      signUp,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  )
}
