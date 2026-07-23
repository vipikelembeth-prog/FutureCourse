import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { resetPassword } from '../api/auth'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [showPw, setShowPw] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (!token) {
      setError('Invalid reset link.')
      return
    }
    setLoading(true)
    try {
      await resetPassword(token, form.password)
      setDone(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. This link may have expired.')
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

        {done ? (
          <div className="text-center">
            <div className="text-4xl mb-4">✅</div>
            <h1 className="text-xl font-semibold text-stone-800 mb-2">Password reset!</h1>
            <p className="text-sm text-stone-500">Redirecting you to sign in...</p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-stone-800 mb-1">Set new password</h1>
            <p className="text-sm text-stone-500 mb-6">
              Choose a strong password for your account.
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

            {!token && (
              <div
                className="mb-5 rounded-lg px-4 py-3 text-sm text-amber-600"
                style={{
                  background: 'rgba(245,158,11,0.08)',
                  border: '1px solid rgba(245,158,11,0.2)',
                }}
              >
                Invalid or missing reset token. Please request a new reset link.
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-stone-700">New password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    className={inputCls + ' pr-14'}
                    style={{
                      background: '#fafaf9',
                      border: '1px solid rgba(0,0,0,0.12)',
                      color: '#1c1917',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-stone-700">Confirm password</label>
                <input
                  type="password"
                  placeholder="Re-enter new password"
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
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
                disabled={loading || !token}
                className="w-full text-white font-medium rounded-lg py-2.5 text-sm transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
              >
                {loading ? 'Resetting...' : 'Reset password'}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-stone-400">
              <Link to="/login" className="text-blue-600 hover:text-blue-700 transition-colors">
                ← Back to Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
