import { useEffect, useState } from 'react'
import { getMyResults } from '../../api/quiz'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}

const rankBadge = (i) => {
  if (i === 0)
    return {
      background: 'rgba(251,191,36,0.15)',
      color: '#fbbf24',
      border: '1px solid rgba(251,191,36,0.3)',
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

export default function MyResults() {
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(null)
  const { t } = useTranslation()
  const navigate = useNavigate()

  useEffect(() => {
    getMyResults().then((r) => {
      setResults(r.data)
      if (r.data.length) setSelected(r.data[0])
    })
  }, [])

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <h1 className="text-xl font-semibold text-stone-800">{t('student.results.title')}</h1>
          <span
            className="text-xs font-medium px-2.5 py-1 rounded-full text-blue-400"
            style={{
              background: 'rgba(59,130,246,0.12)',
              border: '1px solid rgba(59,130,246,0.2)',
            }}
          >
            {results.length}{' '}
            {results.length === 1 ? t('student.results.attempt') : t('student.results.attempts')}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-10">
        {results.length === 0 ? (
          <div className="rounded-2xl p-16 text-center" style={card}>
            <div className="text-5xl mb-4">📊</div>
            <p className="text-base text-stone-500 mb-2">{t('student.results.noAttempts')}</p>
            <p className="text-sm text-stone-400 mb-6">{t('student.results.noAttemptsSubtitle')}</p>
            <button
              onClick={() => navigate('/student/quiz')}
              className="text-white font-medium rounded-xl px-6 py-2.5 text-sm"
              style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
            >
              {t('student.results.takeQuizNow')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6">
            {/* Sidebar */}
            <div className="flex flex-col gap-2">
              {results.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className="rounded-xl p-4 text-left transition-all"
                  style={
                    selected?.id === r.id
                      ? {
                          background: 'rgba(10,102,194,0.08)',
                          border: '1px solid rgba(10,102,194,0.4)',
                        }
                      : { ...card }
                  }
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-stone-500">
                      {t('student.results.attempt_label')} {results.length - i}
                    </span>
                    {i === 0 && (
                      <span
                        className="text-xs font-semibold text-emerald-400 px-2 py-0.5 rounded-full"
                        style={{
                          background: 'rgba(16,185,129,0.12)',
                          border: '1px solid rgba(16,185,129,0.2)',
                        }}
                      >
                        {t('student.results.latest')}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-stone-800 truncate">
                    {r.recommendations?.[0]?.courseName || t('student.results.na')}
                  </p>
                  <p className="text-xs text-stone-400 mt-1">
                    {new Date(r.takenAt).toLocaleDateString()}
                  </p>
                </button>
              ))}
            </div>

            {/* Detail */}
            {selected && (
              <div className="space-y-4">
                <div
                  className="rounded-2xl p-6 overflow-hidden relative"
                  style={{
                    background: 'linear-gradient(135deg, #004182 0%, #0a66c2 60%, #0077b5 100%)',
                    border: '1px solid rgba(10,102,194,0.3)',
                  }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none opacity-30"
                    style={{
                      background:
                        'radial-gradient(circle at 80% 50%, rgba(10,102,194,0.5), transparent 60%)',
                    }}
                  />
                  <div className="relative z-10">
                    <p className="text-blue-300 text-xs font-semibold uppercase tracking-wider mb-1">
                      {t('student.results.topMatch')}
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {selected.recommendations?.[0]?.courseName || t('student.results.na')}
                    </p>
                    <p className="text-sm text-stone-500 mt-1">
                      {t('student.results.takenOn')} {new Date(selected.takenAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl" style={card}>
                  <div className="px-5 pt-5 pb-2">
                    <h2 className="text-sm font-semibold text-stone-800">
                      {t('student.results.recommendations')}
                    </h2>
                  </div>
                  <div className="px-5 pb-5 flex flex-col gap-2">
                    {selected.recommendations?.map((rec, i) => (
                      <div
                        key={i}
                        className="flex gap-4 items-center p-3 rounded-xl cursor-pointer transition-all"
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
                              courseId: rec.courseId,
                              courseName: rec.courseName,
                              matchPercent: rec.matchPercent,
                            },
                          })
                        }
                      >
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={rankBadge(i)}
                        >
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-sm font-medium text-stone-800">
                              {rec.courseName}
                            </span>
                            <span
                              className="text-xs font-semibold px-2 py-0.5 rounded-full text-blue-400"
                              style={{
                                background: 'rgba(59,130,246,0.12)',
                                border: '1px solid rgba(59,130,246,0.2)',
                              }}
                            >
                              {rec.matchPercent}%
                            </span>
                          </div>
                          <div
                            className="h-1.5 rounded-full"
                            style={{ background: 'rgba(0,0,0,0.07)' }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${rec.matchPercent}%`,
                                background: 'linear-gradient(90deg, #004182, #0a66c2)',
                              }}
                            />
                          </div>
                          {rec.salaryRange && (
                            <p className="text-xs text-stone-400 mt-1">{rec.salaryRange}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selected.aptitudeScore && (
                  <div className="rounded-xl p-5" style={card}>
                    <h3 className="text-sm font-semibold text-stone-800 mb-2">🧠 Aptitude Check</h3>
                    <div className="flex items-center gap-4">
                      <div className="text-2xl font-bold" style={{ color: '#0a66c2' }}>
                        {selected.aptitudeScore.correct}/{selected.aptitudeScore.total}
                      </div>
                      <div
                        className="flex-1 h-1.5 rounded-full"
                        style={{ background: 'rgba(0,0,0,0.07)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${selected.aptitudeScore.percent}%`,
                            background: 'linear-gradient(90deg, #004182, #0a66c2)',
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-stone-500">
                        {selected.aptitudeScore.percent}%
                      </span>
                    </div>
                  </div>
                )}

                {selected.constraintNotes?.length > 0 && (
                  <div
                    className="rounded-xl p-5"
                    style={{
                      background: 'rgba(245,158,11,0.08)',
                      border: '1px solid rgba(245,158,11,0.2)',
                    }}
                  >
                    <h3 className="text-sm font-semibold text-amber-600 mb-2">
                      🎯 Things Worth Considering
                    </h3>
                    <ul className="space-y-2">
                      {selected.constraintNotes.map((note, i) => (
                        <li key={i} className="text-sm text-stone-700 leading-relaxed">
                          • {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selected.aiInsight && (
                  <div
                    className="rounded-xl p-5"
                    style={{
                      background: 'rgba(10,102,194,0.08)',
                      border: '1px solid rgba(10,102,194,0.2)',
                    }}
                  >
                    <h3 className="text-sm font-semibold text-blue-600 mb-2">
                      {t('student.results.aiInsight')}
                    </h3>
                    <p className="text-sm text-stone-700 leading-relaxed">
                      {selected.aiInsight.insight}
                    </p>
                  </div>
                )}

                <button
                  onClick={() => navigate('/student/quiz')}
                  className="text-white font-medium rounded-xl px-5 py-2.5 text-sm"
                  style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                >
                  {t('student.results.retake')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
