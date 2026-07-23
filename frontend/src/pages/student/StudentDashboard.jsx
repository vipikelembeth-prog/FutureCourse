import { useEffect, useState } from 'react'
import { getMyResults } from '../../api/quiz'
import { getMyRecommendations } from '../../api/counselor'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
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

const rankBadge = (i) => {
  if (i === 0)
    return {
      background: 'rgba(251,191,36,0.15)',
      color: '#fbbf24',
      border: '1px solid rgba(251,191,36,0.25)',
    }
  if (i === 1)
    return {
      background: 'rgba(148,163,184,0.12)',
      color: '#94a3b8',
      border: '1px solid rgba(148,163,184,0.2)',
    }
  return {
    background: 'rgba(251,146,60,0.15)',
    color: '#fb923c',
    border: '1px solid rgba(251,146,60,0.25)',
  }
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [counselorRecs, setCounselorRecs] = useState([])
  const latest = results[0]

  useEffect(() => {
    getMyResults().then((r) => setResults(r.data))
    getMyRecommendations().then((r) => setCounselorRecs(r.data))
  }, [])

  const radarData =
    latest?.categoryScores?.map((s) => ({ category: s.category, score: s.matchPercent })) || []

  const stats = [
    {
      label: t('student.dashboard.quizzesTaken'),
      value: results.length,
      gradient: 'from-blue-600/20 to-blue-600/5',
      border: 'rgba(59,130,246,0.25)',
      icon: '📝',
    },
    {
      label: t('student.dashboard.topMatch'),
      value:
        latest?.recommendations?.[0]?.matchPercent != null
          ? `${latest.recommendations[0].matchPercent}%`
          : '--',
      gradient: 'from-blue-600/20 to-blue-600/5',
      border: 'rgba(10,102,194,0.25)',
      icon: '🎯',
    },
    {
      label: t('student.dashboard.topCourse'),
      value: latest?.recommendations?.[0]?.courseName ?? t('student.dashboard.na'),
      gradient: 'from-emerald-600/20 to-emerald-600/5',
      border: 'rgba(16,185,129,0.25)',
      icon: '🏆',
      small: true,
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
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 80% 50%, rgba(10,102,194,0.4) 0%, transparent 60%)',
            }}
          />
          <div className="relative z-10">
            <p className="text-blue-300 text-xs font-semibold uppercase tracking-widest mb-1">
              {t('student.dashboard.welcome')}
            </p>
            <h1 className="text-2xl font-bold text-white">{user?.fullName}</h1>
            <p className="text-stone-500 mt-1 text-sm">{t('student.dashboard.subtitle')}</p>
          </div>
          <button
            onClick={() => navigate('/student/quiz')}
            className="relative z-10 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all flex-shrink-0"
            style={{
              background: 'rgba(255,255,255,0.18)',
              border: '1px solid rgba(255,255,255,0.3)',
              backdropFilter: 'blur(8px)',
            }}
          >
            {t('student.dashboard.takeQuiz')}
          </button>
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
                <div
                  className={`font-bold text-stone-800 ${s.small ? 'text-base leading-tight truncate max-w-[140px]' : 'text-3xl'}`}
                >
                  {s.value}
                </div>
                <div className="text-xs text-stone-500 mt-1">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Interest Profile */}
          {radarData.length > 0 ? (
            <div className="rounded-xl" style={card}>
              <div className="px-5 pt-5 pb-2">
                <h2 className="text-sm font-semibold text-stone-800">
                  {t('student.dashboard.interestProfile')}
                </h2>
              </div>
              <div className="px-5 pb-5">
                <ResponsiveContainer width="100%" height={240}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(0,0,0,0.06)" />
                    <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: '#78716c' }} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#0a66c2"
                      fill="#0a66c2"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                    <Tooltip formatter={(v) => `${v}%`} contentStyle={tooltipStyle} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div
              className="rounded-xl flex flex-col items-center justify-center h-60 gap-4"
              style={card}
            >
              <p className="text-sm text-stone-400 text-center px-6">
                {t('student.dashboard.noProfile')}
              </p>
              <button
                onClick={() => navigate('/student/quiz')}
                className="text-white font-medium rounded-lg px-4 py-2 text-sm"
                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
              >
                {t('nav.takeQuiz')}
              </button>
            </div>
          )}

          {/* Top Recommendations */}
          <div className="rounded-xl" style={card}>
            <div className="px-5 pt-5 pb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-800">
                {t('student.dashboard.topRecommendations')}
              </h2>
              {latest?.recommendations?.length > 0 && (
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-full text-blue-400"
                  style={{
                    background: 'rgba(59,130,246,0.12)',
                    border: '1px solid rgba(59,130,246,0.2)',
                  }}
                >
                  {latest.recommendations.length} {t('student.dashboard.courses')}
                </span>
              )}
            </div>
            <div className="px-5 pb-5">
              {latest?.recommendations?.length ? (
                <div className="flex flex-col gap-1">
                  {latest.recommendations.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-xl p-3 cursor-pointer transition-all"
                      style={{ border: '1px solid transparent' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(59,130,246,0.06)'
                        e.currentTarget.style.borderColor = 'rgba(59,130,246,0.12)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent'
                        e.currentTarget.style.borderColor = 'transparent'
                      }}
                      onClick={() =>
                        navigate('/student/course', {
                          state: {
                            courseId: r.courseId,
                            courseName: r.courseName,
                            matchPercent: r.matchPercent,
                          },
                        })
                      }
                    >
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={rankBadge(i)}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-stone-800 truncate">
                          {r.courseName}
                        </div>
                        <div className="text-xs text-stone-400 mt-0.5">{r.salaryRange}</div>
                      </div>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full text-blue-400 flex-shrink-0"
                        style={{
                          background: 'rgba(59,130,246,0.12)',
                          border: '1px solid rgba(59,130,246,0.2)',
                        }}
                      >
                        {r.matchPercent}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 gap-4">
                  <p className="text-sm text-stone-400 text-center">
                    {t('student.dashboard.noRecommendations')}
                  </p>
                  <button
                    onClick={() => navigate('/student/quiz')}
                    className="text-white font-medium rounded-lg px-4 py-2 text-sm"
                    style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                  >
                    {t('student.dashboard.startNow')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Counselor Advice */}
        {counselorRecs.length > 0 && (
          <div className="rounded-xl" style={card}>
            <div className="px-5 pt-5 pb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-800">
                {t('student.dashboard.counselorAdvice')}
              </h2>
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full text-blue-600"
                style={{
                  background: 'rgba(10,102,194,0.12)',
                  border: '1px solid rgba(10,102,194,0.2)',
                }}
              >
                {counselorRecs.length} {t('student.dashboard.messages')}
              </span>
            </div>
            <div className="px-5 pb-5">
              <div className="flex flex-col gap-4">
                {counselorRecs.map((r, i) => {
                  const isOutdated =
                    latest?.takenAt && new Date(r.createdAt) < new Date(latest.takenAt)
                  return (
                    <div key={i} className="flex gap-4">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0 text-white"
                        style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                      >
                        {r.counselorName?.charAt(0)?.toUpperCase()}
                      </div>
                      <div
                        className="flex-1 pl-4"
                        style={{
                          borderLeft: `2px solid ${isOutdated ? 'rgba(245,158,11,0.4)' : 'rgba(10,102,194,0.3)'}`,
                        }}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="text-sm font-semibold text-stone-800">
                            {r.counselorName}
                          </div>
                          <div className="text-xs text-stone-400">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </div>
                          {isOutdated && (
                            <span
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                background: 'rgba(245,158,11,0.15)',
                                border: '1px solid rgba(245,158,11,0.3)',
                                color: '#fbbf24',
                              }}
                            >
                              ⚠️ Before your latest quiz
                            </span>
                          )}
                          {!isOutdated && latest?.takenAt && (
                            <span
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                background: 'rgba(16,185,129,0.12)',
                                border: '1px solid rgba(16,185,129,0.25)',
                                color: '#34d399',
                              }}
                            >
                              ✓ After your latest quiz
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-stone-700 leading-relaxed mt-2">
                          {r.recommendation}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
