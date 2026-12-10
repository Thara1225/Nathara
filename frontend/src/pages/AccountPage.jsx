import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const getReturnPath = (value) => value?.startsWith('/') && !value.startsWith('//') ? value : '/cart'

export default function AccountPage() {
  const { user, loading, error: authError, configured, signIn, signUp, signOut } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [mode, setMode] = useState('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const returnPath = getReturnPath(searchParams.get('return'))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)
    try {
      if (mode === 'sign-up') {
        const { session } = await signUp(email.trim(), password)
        if (session) navigate(returnPath, { replace: true })
        else setMessage('Check your email for a confirmation link, then sign in to continue.')
      } else {
        await signIn(email.trim(), password)
        navigate(returnPath, { replace: true })
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not complete your request.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    setError('')
    setSubmitting(true)
    try {
      await signOut()
      setMessage('You have signed out.')
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'We could not sign you out.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-off-white px-5 pb-20 pt-[120px] text-ink md:px-10 md:pt-36">
      <section className="mx-auto max-w-xl border border-ink/10 bg-white p-6 sm:p-10">
        <p className="text-[9px] uppercase tracking-[0.22em] text-wine">Your Nathara account</p>
        <h1 className="editorial-heading mt-3 text-4xl text-ink">{user ? 'Welcome back' : 'Your account'}</h1>
        <p className="mt-3 text-sm leading-6 text-ink/60">
          Sign in to save your shopping bag to your account and access it again later.
        </p>

        {!configured && (
          <div role="status" className="mt-7 border border-peach bg-cream p-4 text-sm leading-6 text-ink/75">
            Email accounts are not connected yet. Set up a Supabase project, run the SQL in <code>supabase/schema.sql</code>, and add the project URL and publishable key to <code>.env.local</code>. See the setup steps in README.
          </div>
        )}

        {loading && <p className="mt-7 text-sm text-ink/60">Checking your account…</p>}

        {configured && !loading && user && (
          <div className="mt-7">
            <p className="border border-ink/10 bg-cream/50 p-4 text-sm">{user.email}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/cart" className="button-primary">View my bag</Link>
              <button type="button" onClick={handleSignOut} disabled={submitting} className="button-outline">
                {submitting ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          </div>
        )}

        {configured && !loading && !user && (
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block text-[10px] uppercase tracking-[0.13em] text-ink/70">
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 min-h-11 w-full border border-ink/20 bg-off-white px-3 text-sm normal-case tracking-normal outline-none transition focus:border-wine"
              />
            </label>
            <label className="block text-[10px] uppercase tracking-[0.13em] text-ink/70">
              Password
              <input
                type="password"
                autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 min-h-11 w-full border border-ink/20 bg-off-white px-3 text-sm normal-case tracking-normal outline-none transition focus:border-wine"
              />
              {mode === 'sign-up' && <span className="mt-1 block normal-case tracking-normal text-ink/45">Use at least 8 characters.</span>}
            </label>
            {(error || authError) && <p role="alert" className="text-sm text-red-800">{error || authError}</p>}
            {message && <p role="status" className="text-sm text-wine">{message}</p>}
            <button type="submit" disabled={submitting} className="button-primary w-full disabled:cursor-wait disabled:opacity-60">
              {submitting ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
            </button>
            <p className="text-center text-xs text-ink/60">
              {mode === 'sign-up' ? 'Already have an account?' : 'New to Nathara?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode((current) => current === 'sign-up' ? 'sign-in' : 'sign-up')
                  setError('')
                  setMessage('')
                }}
                className="text-wine underline underline-offset-2"
              >
                {mode === 'sign-up' ? 'Sign in' : 'Create one'}
              </button>
            </p>
          </form>
        )}

        {!configured && (error || authError) && <p role="alert" className="mt-4 text-sm text-red-800">{error || authError}</p>}
        {configured && user && (error || authError || message) && (
          <p role={error || authError ? 'alert' : 'status'} className={`mt-4 text-sm ${error || authError ? 'text-red-800' : 'text-wine'}`}>
            {error || authError || message}
          </p>
        )}
      </section>
    </main>
  )
}