import { useEffect, useState } from 'react'
import { getMyStudents } from '../../api/counselor'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useTranslation } from 'react-i18next'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const tooltipStyle = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.12)',
  borderRadius: 8,
  fontSize: 13,
  color: '#1c1917',
}

const statusBadge = (status) => {
  if (status === 'Active')
    return {
      background: 'rgba(16,185,129,0.15)',
      border: '1px solid rgba(16,185,129,0.25)',
      color: '#34d399',
    }
  if (status === 'Pending')
    return {
      background: 'rgba(245,158,11,0.15)',
      border: '1px solid rgba(245,158,11,0.25)',
      color: '#fbbf24',
    }
  return {
    background: 'rgba(239,68,68,0.15)',
    border: '1px solid rgba(239,68,68,0.25)',
    color: '#f87171',
  }
}

export default function CounselorDashboard() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [students, setStudents] = useState([])

  useEffect(() => {
    getMyStudents().then((r) => setStudents(r.data))
  }, [])

  const activeCount = students.filter((s) => s.status === 'Active').length
  const pendingCount = students.filter((s) => s.status === 'Pending').length

  const chartData = [
    { name: 'Total', count: students.length, fill: '#3b82f6' },
    { name: 'Active', count: activeCount, fill: '#10b981' },
    { name: 'Pending', count: pendingCount, fill: '#f59e0b' },
  ]

  const stats = [
    {
      value: students.length,
      label: t('counselor.dashboard.assignedStudents'),
      gradient: 'from-cyan-600/20 to-cyan-600/5',
      border: 'rgba(6,182,212,0.25)',
      icon: '👥',
    },
    {
      value: activeCount,
      label: t('counselor.dashboard.activeStudents'),
      gradient: 'from-emerald-600/20 to-emerald-600/5',
      border: 'rgba(16,185,129,0.25)',
      icon: '✅',
    },
    {
      value: pendingCount,
      label: t('counselor.dashboard.pendingStudents'),
      gradient: 'from-amber-600/20 to-amber-600/5',
      border: 'rgba(245,158,11,0.25)',
      icon: '⏳',
    },
  ]

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome Hero */}
        <div
          className="rounded-2xl p-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 overflow-hidden relative"
          style={{
            background: 'linear-gradient(135deg, #004182 0%, #0a66c2 60%, #0077b5 100%)',
            border: '1px solid rgba(10,102,194,0.3)',
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              background:
                'radial-gradient(circle at 80% 50%, rgba(20,184,166,0.4) 0%, transparent 60%)',
            }}
          />
          <div className="relative z-10">
            <p className="text-purple-200 text-xs font-semibold uppercase tracking-widest mb-1">
              {t('counselor.dashboard.title')}
            </p>
            <h1 className="text-2xl font-bold text-white">
              {t('counselor.dashboard.welcome')} {user?.fullName}
            </h1>
            <p className="text-white/70 text-sm mt-1">{t('counselor.dashboard.subtitle')}</p>
          </div>
          <Link
            to="/counselor/students"
            className="relative z-10 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all flex-shrink-0"
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.3)',
            }}
          >
            {t('counselor.dashboard.viewAll')}
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {stats.map((s, i) => (
            <div
              key={i}
              className={`rounded-xl p-5 bg-gradient-to-br ${s.gradient} flex items-center gap-4`}
              style={{ border: `1px solid ${s.border}` }}
            >
              <div className="text-2xl">{s.icon}</div>
              <div>
                <div className="text-3xl font-bold text-stone-800">{s.value}</div>
                <div className="text-xs text-stone-500 mt-1">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Chart */}
          <div className="rounded-xl" style={card}>
            <div className="px-5 pt-5 pb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-800">
                {t('counselor.dashboard.studentOverview')}
              </h2>
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full text-teal-400"
                style={{
                  background: 'rgba(20,184,166,0.12)',
                  border: '1px solid rgba(20,184,166,0.2)',
                }}
              >
                {t('counselor.dashboard.current')}
              </span>
            </div>
            <div className="px-5 pb-5">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barSize={48}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <rect key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Students */}
          <div className="rounded-xl" style={card}>
            <div className="px-5 pt-5 pb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-800">
                {t('counselor.dashboard.recentStudents')}
              </h2>
              <Link
                to="/counselor/students"
                className="text-sm font-medium text-teal-400 hover:text-teal-300 transition-colors"
              >
                {t('counselor.dashboard.viewAll2')}
              </Link>
            </div>
            <div className="px-5 pb-5">
              {students.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <p className="text-stone-400 text-sm">{t('counselor.dashboard.noStudents')}</p>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {students.slice(0, 5).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center gap-3 py-2.5 px-2 rounded-xl transition-all cursor-pointer"
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'rgba(20,184,166,0.06)')
                      }
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                      >
                        {s.fullName?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-stone-800 truncate">
                          {s.fullName}
                        </div>
                        <div className="text-xs text-stone-400 truncate">{s.email}</div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={statusBadge(s.status)}
                        >
                          {s.status === 'Active'
                            ? t('counselor.dashboard.active')
                            : t('counselor.dashboard.pending')}
                        </span>
                        <Link
                          to="/counselor/students"
                          state={{ preSelectId: s.id }}
                          className="text-xs font-medium rounded-md px-2.5 py-1 transition-colors text-teal-400"
                          style={{
                            background: 'rgba(20,184,166,0.1)',
                            border: '1px solid rgba(20,184,166,0.2)',
                          }}
                        >
                          {t('counselor.dashboard.view')}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
