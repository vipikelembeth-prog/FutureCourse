import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false })
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const { loginUser } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const registered = location.state?.registered

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatusMsg(null)
    setLoading(true)
    try {
      const res = await login(form)
      const { data } = res.data
      loginUser(data.token, { fullName: data.fullName, email: data.email, role: data.role })
      if (data.role === 'Admin') navigate('/admin')
      else if (data.role === 'Student') navigate('/student')
      else navigate('/counselor')
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: '🎯', text: t('auth.feature1') },
    { icon: '👨‍💼', text: t('auth.feature2') },
    { icon: '🏛', text: t('auth.feature3') },
  ]

  const inputCls =
    'w-full rounded-lg px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'

  return (
    <div className="flex min-h-screen" style={{ background: '#eef3f8' }}>
      {/* Left panel */}
      <div
        className="hidden md:flex w-[400px] shrink-0 flex-col justify-between p-12 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #004182 0%, #0a66c2 60%, #0077b5 100%)',
          borderRight: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div
          className="absolute top-0 left-0 w-64 h-64 rounded-full opacity-20 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)',
            transform: 'translate(-30%, -30%)',
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-64 h-64 rounded-full opacity-10 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)',
            transform: 'translate(30%, 30%)',
          }}
        />

        <div className="relative z-10">
          <div className="font-bold text-xl mb-12 tracking-tight text-white">{t('brand')}</div>
          <h2 className="text-2xl font-semibold text-white leading-snug mb-3">
            {t('auth.tagline')}
          </h2>
          <p className="text-sm text-white/75 leading-relaxed mb-10">{t('auth.subtitle')}</p>
          <div className="flex flex-col gap-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-white">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
                  style={{
                    background: 'rgba(255,255,255,0.18)',
                    border: '1px solid rgba(255,255,255,0.25)',
                  }}
                >
                  {f.icon}
                </div>
                {f.text}
              </div>
            ))}
          </div>
        </div>
        <div className="text-xs text-white/45 relative z-10">{t('auth.copyright')}</div>
      </div>

      {/* Right panel */}
      <div
        className="flex-1 flex items-center justify-center p-8"
        style={{ background: '#eef3f8' }}
      >
        <div
          className="w-full max-w-md rounded-2xl p-8"
          style={{
            background: '#ffffff',
            border: '1px solid rgba(0,0,0,0.07)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
          }}
        >
          <h1 className="text-2xl font-semibold text-stone-900 mb-1">{t('auth.login.title')}</h1>
          <p className="text-sm text-stone-500 mb-6">{t('auth.login.subtitle')}</p>

          {registered && (
            <div
              className="mb-5 rounded-lg px-4 py-3 text-sm text-emerald-400"
              style={{
                background: 'rgba(16,185,129,0.1)',
                border: '1px solid rgba(16,185,129,0.2)',
              }}
            >
              {t('auth.login.registered')}
            </div>
          )}
          {statusMsg && (
            <div
              className="mb-5 rounded-lg px-4 py-3 text-sm text-red-400"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              {statusMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-stone-700">{t('auth.email')}</label>
              <input
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className={inputCls}
                style={{ background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)' }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-stone-700">{t('auth.password')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  className={inputCls + ' pr-14'}
                  style={{ background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 transition-colors"
                >
                  {showPassword ? t('auth.hide') : t('auth.show')}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.rememberMe}
                  onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span className="text-sm text-stone-500">{t('auth.rememberMe')}</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
              >
                {t('auth.forgotPassword')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-white font-medium rounded-lg py-2.5 text-sm transition-all disabled:opacity-60 mt-1"
              style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
            >
              {loading ? t('auth.login.signingIn') : t('auth.login.signIn')}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-stone-500">
            {t('auth.login.noAccount')}{' '}
            <Link
              to="/register"
              className="font-medium text-blue-600 hover:text-blue-800 transition-colors"
            >
              {t('auth.login.createOne')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
