import { useEffect, useState } from 'react'
import { getAdminDashboard } from '../../api/dashboard'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

const COLORS = ['#3b82f6', '#0a66c2', '#f59e0b']
const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const tooltipStyle = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.12)',
  borderRadius: 8,
  fontSize: 12,
  color: '#1c1917',
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [regenerating, setRegenerating] = useState(false)
  const { t } = useTranslation()

  useEffect(() => {
    getAdminDashboard().then((r) => setData(r.data))
  }, [])

  const statConfig = [
    {
      label: t('admin.dashboard.totalStudents'),
      key: 'totalStudents',
      gradient: 'from-blue-600/30 to-blue-600/5',
      border: 'border-blue-500/30',
      icon: '🎓',
      iconBg: 'rgba(59,130,246,0.15)',
    },
    {
      label: t('admin.dashboard.counselors'),
      key: 'totalCounselors',
      gradient: 'from-blue-600/30 to-blue-600/5',
      border: 'border-blue-500/30',
      icon: '👨‍💼',
      iconBg: 'rgba(10,102,194,0.15)',
    },
    {
      label: t('admin.dashboard.pendingApprovals'),
      key: 'pendingApprovals',
      gradient: 'from-amber-600/30 to-amber-600/5',
      border: 'border-amber-500/30',
      icon: '⏳',
      iconBg: 'rgba(245,158,11,0.15)',
    },
    {
      label: t('admin.dashboard.totalCourses'),
      key: 'totalCourses',
      gradient: 'from-emerald-600/30 to-emerald-600/5',
      border: 'border-emerald-500/30',
      icon: '📚',
      iconBg: 'rgba(16,185,129,0.15)',
    },
    {
      label: t('admin.dashboard.quizzesTaken'),
      key: 'totalQuizzesTaken',
      gradient: 'from-pink-600/30 to-pink-600/5',
      border: 'border-pink-500/30',
      icon: '✅',
      iconBg: 'rgba(236,72,153,0.15)',
    },
  ]

  const handleRegenerateQuiz = async () => {
    if (!window.confirm(t('admin.dashboard.regenerateConfirm'))) return
    setRegenerating(true)
    try {
      const res = await api.post('/quiz/regenerate')
      toast.success(`✅ ${res.data.message}`)
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.dashboard.regenerateFailed'))
    } finally {
      setRegenerating(false)
    }
  }

  if (!data)
    return (
      <div className="min-h-screen" style={{ background: '#eef3f8' }}>
        <div className="flex items-center justify-center h-[calc(100vh-56px)]">
          <p className="text-stone-400 text-sm">{t('admin.dashboard.loading')}</p>
        </div>
      </div>
    )

  const pieData = [
    { name: t('admin.dashboard.totalStudents'), value: data.totalStudents },
    { name: t('admin.dashboard.counselors'), value: data.totalCounselors },
    { name: t('admin.dashboard.pendingApprovals'), value: data.pendingApprovals },
  ]

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      {/* Sub-header */}
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-stone-800">{t('admin.dashboard.title')}</h1>
            <p className="text-xs text-stone-400 mt-0.5">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <button
            onClick={handleRegenerateQuiz}
            disabled={regenerating}
            className="text-white rounded-lg px-4 py-2 text-sm font-medium transition-all disabled:opacity-50 flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
          >
            {regenerating ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>{' '}
                {t('admin.dashboard.generating')}
              </>
            ) : (
              t('admin.dashboard.regenerateQuiz')
            )}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-10">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          {statConfig.map((s) => (
            <div
              key={s.key}
              className={`rounded-xl p-5 border ${s.border} bg-gradient-to-br ${s.gradient} flex items-center gap-3`}
            >
              <div
                className="rounded-lg p-2 text-xl leading-none flex-shrink-0"
                style={{ background: s.iconBg }}
              >
                {s.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-stone-800">{data[s.key]}</p>
                <p className="text-xs text-stone-500 mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="rounded-xl p-5" style={card}>
            <h2 className="text-sm font-semibold text-stone-800 mb-4">
              {t('admin.dashboard.popularCourses')}
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.popularCourses} barSize={28}>
                <XAxis
                  dataKey="courseName"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(59,130,246,0.08)' }} />
                <Bar dataKey="count" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#0a66c2" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl p-5" style={card}>
            <h2 className="text-sm font-semibold text-stone-800 mb-4">
              {t('admin.dashboard.userDistribution')}
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  innerRadius={42}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={10}
                  wrapperStyle={{ fontSize: 13, color: '#78716c' }}
                />
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl overflow-hidden" style={card}>
          <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
            <h2 className="text-sm font-semibold text-stone-800">
              {t('admin.dashboard.recentActivity')}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.02)' }}>
                  {[
                    t('admin.dashboard.action'),
                    t('admin.dashboard.details'),
                    t('admin.dashboard.time'),
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-6 py-3 text-left"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recentActivities.map((a, i) => (
                  <tr
                    key={i}
                    className="transition-colors"
                    style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = 'rgba(59,130,246,0.04)')
                    }
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td className="px-6 py-3 text-sm">
                      <span
                        className="text-blue-600 text-xs font-medium px-2.5 py-1 rounded-full"
                        style={{
                          background: 'rgba(59,130,246,0.06)',
                          border: '1px solid rgba(59,130,246,0.2)',
                        }}
                      >
                        {a.action}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-stone-700">{a.details}</td>
                    <td className="px-6 py-3 text-sm text-stone-400 whitespace-nowrap">
                      {new Date(a.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
