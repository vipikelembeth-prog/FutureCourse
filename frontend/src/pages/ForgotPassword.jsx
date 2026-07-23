import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../api/auth'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await forgotPassword(email)
      setSent(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputCls =
    'w-full rounded-lg px-3 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'

  return (
    <div
      className="flex min-h-screen items-center justify-center p-8"
      style={{ background: '#eef3f8' }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-8"
        style={{
          background: '#ffffff',
          border: '1px solid rgba(0,0,0,0.07)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        }}
      >
        <div className="font-bold text-lg mb-8 tracking-tight text-blue-700">Edu-Carrier</div>

        {sent ? (
          <div className="text-center">
            <div className="text-4xl mb-4">📬</div>
            <h1 className="text-xl font-semibold text-stone-800 mb-2">Check your inbox</h1>
            <p className="text-sm text-stone-500 mb-6">
              If an account with that email exists, we sent a password reset link. Check your spam
              folder too.
            </p>
            <Link
              to="/login"
              className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
            >
              ← Back to Sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-stone-800 mb-1">Forgot password?</h1>
            <p className="text-sm text-stone-500 mb-6">
              Enter your email and we&apos;ll send you a reset link.
            </p>

            {error && (
              <div
                className="mb-5 rounded-lg px-4 py-3 text-sm text-red-500"
                style={{
                  background: 'rgba(239,68,68,0.07)',
                  border: '1px solid rgba(239,68,68,0.2)',
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-stone-700">Email address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={inputCls}
                  style={{
                    background: '#fafaf9',
                    border: '1px solid rgba(0,0,0,0.12)',
                    color: '#1c1917',
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full text-white font-medium rounded-lg py-2.5 text-sm transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
              >
                {loading ? 'Sending...' : 'Send reset link'}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-stone-400">
              Remembered it?{' '}
              <Link
                to="/login"
                className="font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
