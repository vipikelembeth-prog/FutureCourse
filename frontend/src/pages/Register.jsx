import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../api/auth'
import { useTranslation } from 'react-i18next'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 2 })
  const [emailError, setEmailError] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { t } = useTranslation()
  const navigate = useNavigate()

  const handleEmailChange = (e) => {
    const val = e.target.value
    setForm({ ...form, email: val })
    if (val && !emailRegex.test(val)) setEmailError(t('auth.register.emailInvalid'))
    else setEmailError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!emailRegex.test(form.email)) {
      setEmailError(t('auth.register.emailInvalid'))
      return
    }
    setErrorMsg('')
    setLoading(true)
    try {
      await register({ ...form, role: Number(form.role) })
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('auth.register.failed'))
    } finally {
      setLoading(false)
    }
  }

  const inputCls =
    'w-full rounded-lg px-3 py-2 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'

  return (
    <div className="flex min-h-screen" style={{ background: '#eef3f8' }}>
      {/* Left panel */}
      <div
        className="hidden md:flex w-[420px] shrink-0 flex-col justify-between p-12 relative overflow-hidden"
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
          <div className="font-bold text-2xl mb-10 tracking-tight text-white">{t('brand')}</div>
          <h2 className="text-xl font-semibold text-white mb-2">{t('auth.register.tagline')}</h2>
          <p className="text-sm text-white/75 leading-relaxed mb-10">
            {t('auth.register.subtitle')}
          </p>
          <div className="flex flex-col gap-6">
            {[
              { n: '1', t: t('auth.login.createOne'), d: t('auth.register.approval') },
              { n: '2', t: t('auth.register.tagline'), d: t('quiz.loading') },
              {
                n: '3',
                t: t('student.dashboard.topRecommendations'),
                d: t('student.dashboard.noRecommendations'),
              },
            ].map((step) => (
              <div key={step.n} className="flex items-start gap-4">
                <div
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white flex-shrink-0"
                  style={{
                    background: 'rgba(255,255,255,0.25)',
                    border: '1px solid rgba(255,255,255,0.4)',
                  }}
                >
                  {step.n}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{step.t}</div>
                  <div className="text-xs text-white/60 mt-0.5">{step.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="text-xs text-white/45 relative z-10">{t('auth.copyright')}</div>
      </div>

      {/* Right panel */}
      <div
        className="flex flex-1 items-center justify-center px-6 py-10"
        style={{ background: '#eef3f8' }}
      >
        <div
          className="w-full max-w-[440px] rounded-2xl p-8"
          style={{
            background: '#ffffff',
            border: '1px solid rgba(0,0,0,0.07)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
          }}
        >
          <h1 className="text-2xl font-bold text-stone-900 mb-1">{t('auth.register.title')}</h1>
          <p className="text-sm text-stone-500 mb-6">{t('auth.register.subtitle2')}</p>

          {errorMsg && (
            <div
              className="mb-5 rounded-lg px-4 py-3 text-sm text-red-400"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-stone-700">
                {t('auth.register.fullName')}
              </label>
              <input
                type="text"
                placeholder={t('auth.register.fullNamePlaceholder')}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
                className={inputCls}
                style={{ background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)' }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-stone-700">{t('auth.email')}</label>
              <input
                type="text"
                placeholder={t('auth.emailPlaceholder')}
                value={form.email}
                onChange={handleEmailChange}
                required
                className={inputCls}
                style={{
                  background: '#fafaf9',
                  border: `1px solid ${emailError ? 'rgba(239,68,68,0.5)' : 'rgba(0,0,0,0.12)'}`,
                }}
              />
              {emailError && <span className="text-xs text-red-500">{emailError}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-stone-700">{t('auth.password')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('auth.register.passwordHint')}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  className={inputCls + ' pr-16'}
                  style={{ background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 font-medium"
                >
                  {showPassword ? t('auth.hide') : t('auth.show')}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-stone-700">
                {t('auth.register.registerAs')}
              </label>
              <div className="flex gap-3">
                {[
                  {
                    value: 2,
                    label: t('auth.register.student'),
                    desc: t('auth.register.studentDesc'),
                  },
                  {
                    value: 3,
                    label: t('auth.register.counselor'),
                    desc: t('auth.register.counselorDesc'),
                  },
                ].map((r) => (
                  <div
                    key={r.value}
                    onClick={() => setForm({ ...form, role: r.value })}
                    className="flex-1 cursor-pointer rounded-xl p-3.5 transition-all"
                    style={{
                      border:
                        Number(form.role) === r.value
                          ? '2px solid #0a66c2'
                          : '2px solid rgba(0,0,0,0.07)',
                      background:
                        Number(form.role) === r.value ? 'rgba(10,102,194,0.08)' : 'transparent',
                    }}
                  >
                    <div className="text-sm font-semibold text-stone-800">{r.label}</div>
                    <div className="text-xs text-stone-400 mt-0.5">{r.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !!emailError}
              className="mt-1 w-full text-white font-medium rounded-lg px-4 py-2.5 text-sm transition-all disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
            >
              {loading ? t('auth.register.creating') : t('auth.register.submit')}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-stone-400">{t('auth.register.approval')}</p>
          <p className="mt-4 text-center text-sm text-stone-500">
            {t('auth.register.haveAccount')}{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-800">
              {t('auth.register.signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
