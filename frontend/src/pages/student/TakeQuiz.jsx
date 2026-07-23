import { useEffect, useState } from 'react'
import { getQuestions, submitQuiz } from '../../api/quiz'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}

const STREAM_MAP = {
  Engineering: {
    tLabel: 'quiz.science_pcm',
    tDetail: 'quiz.science_pcm_sub',
    color: '#3b82f6',
    colorBg: 'rgba(59,130,246,0.15)',
    tExam: 'quiz.science_pcm_exam',
  },
  Science: {
    tLabel: 'quiz.science_pcm',
    tDetail: 'quiz.science_pcm_sub',
    color: '#3b82f6',
    colorBg: 'rgba(59,130,246,0.15)',
    tExam: 'quiz.science_pcm_exam',
  },
  Medicine: {
    tLabel: 'quiz.science_pcb',
    tDetail: 'quiz.science_pcb_sub',
    color: '#10b981',
    colorBg: 'rgba(16,185,129,0.15)',
    tExam: 'quiz.science_pcb_exam',
  },
  Commerce: {
    tLabel: 'quiz.commerce',
    tDetail: 'quiz.commerce_sub',
    color: '#f59e0b',
    colorBg: 'rgba(245,158,11,0.15)',
    tExam: 'quiz.commerce_exam',
  },
  Arts: {
    tLabel: 'quiz.humanities',
    tDetail: 'quiz.humanities_sub',
    color: '#0a66c2',
    colorBg: 'rgba(10,102,194,0.15)',
    tExam: 'quiz.humanities_exam',
  },
  Law: {
    tLabel: 'quiz.humanities',
    tDetail: 'quiz.humanities_sub',
    color: '#0a66c2',
    colorBg: 'rgba(10,102,194,0.15)',
    tExam: 'quiz.humanities_exam',
  },
  Design: {
    tLabel: 'quiz.design',
    tDetail: 'quiz.design_sub',
    color: '#ec4899',
    colorBg: 'rgba(236,72,153,0.15)',
    tExam: 'quiz.design_exam',
  },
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

export default function TakeQuiz() {
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [current, setCurrent] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const { t } = useTranslation()
  const navigate = useNavigate()

  useEffect(() => {
    getQuestions().then((r) => setQuestions(r.data))
  }, [])

  const q = questions[current]
  const total = questions.length
  const progress = total > 0 ? Math.round((current / total) * 100) : 0

  const handleSelect = (optionId) => {
    setAnswers({ ...answers, [q.id]: optionId })
    if (current < total - 1) setTimeout(() => setCurrent(current + 1), 300)
  }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < total) {
      toast.error(t('quiz.answerAll'))
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        answers: Object.entries(answers).map(([qId, oId]) => ({
          questionId: Number(qId),
          selectedOptionId: oId,
        })),
      }
      const res = await submitQuiz(payload)
      setResult(res.data)
      toast.success(t('quiz.submitted'))
    } catch {
      toast.error(t('quiz.failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const topCategory = result?.recommendations?.[0]?.category
  const stream = STREAM_MAP[topCategory]

  if (result)
    return (
      <>
        <div className="min-h-screen py-10 px-4" style={{ background: '#eef3f8' }}>
          <div className="max-w-[680px] mx-auto space-y-4">
            {/* Header */}
            <div
              className="rounded-2xl p-8 text-center overflow-hidden relative"
              style={{
                background: 'linear-gradient(135deg, #004182 0%, #0a66c2 60%, #0077b5 100%)',
                border: '1px solid rgba(10,102,194,0.3)',
              }}
            >
              <div
                className="absolute inset-0 opacity-30 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 0%, rgba(10,102,194,0.5) 0%, transparent 60%)',
                }}
              />
              <div className="relative z-10">
                <div className="text-4xl mb-3">🎉</div>
                <h1 className="text-2xl font-bold text-white mb-1">{t('quiz.resultsReady')}</h1>
                <p className="text-stone-500 text-sm">{t('quiz.resultsSubtitle')}</p>
              </div>
            </div>

            {/* Stream Recommendation */}
            {stream && (
              <div
                className="rounded-2xl p-5"
                style={{ ...card, borderLeftWidth: 4, borderLeftColor: stream.color }}
              >
                <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
                  {t('quiz.recommendedStream')}
                </p>
                <div className="flex items-center gap-4">
                  <div
                    className="text-white rounded-xl px-4 py-3 text-center min-w-[130px]"
                    style={{ background: stream.colorBg, border: `1px solid ${stream.color}40` }}
                  >
                    <div className="text-base font-bold" style={{ color: stream.color }}>
                      {t(stream.tLabel)}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-stone-700 mb-1">{t(stream.tDetail)}</p>
                    <p className="text-xs text-stone-400">
                      {t('quiz.keyExam')}{' '}
                      <span className="font-semibold text-stone-700">{t(stream.tExam)}</span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Recommendations */}
            {result.recommendations?.map((r, i) => (
              <div
                key={i}
                className="rounded-xl p-5 cursor-pointer transition-all"
                style={card}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#eef3f8'
                  e.currentTarget.style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#ffffff'
                  e.currentTarget.style.transform = 'none'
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
                <div className="flex gap-4 items-start">
                  <div
                    className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                    style={rankBadge(i)}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-base font-semibold text-stone-800">{r.courseName}</span>
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full text-blue-400 whitespace-nowrap"
                        style={{
                          background: 'rgba(59,130,246,0.12)',
                          border: '1px solid rgba(59,130,246,0.2)',
                        }}
                      >
                        {r.matchPercent}% {t('quiz.match')}
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full mb-3"
                      style={{ background: 'rgba(0,0,0,0.07)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${r.matchPercent}%`,
                          background: 'linear-gradient(90deg, #004182, #0a66c2)',
                        }}
                      />
                    </div>
                    {r.salaryRange && (
                      <p className="text-sm text-stone-500">
                        {t('quiz.salary')} {r.salaryRange}
                      </p>
                    )}
                    {r.topColleges?.length > 0 && (
                      <p className="text-xs text-stone-400 mt-0.5">
                        {t('quiz.colleges')} {r.topColleges.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Aptitude Score */}
            {result.aptitudeScore && (
              <div className="rounded-xl p-5" style={card}>
                <h3 className="text-sm font-semibold text-stone-800 mb-2">🧠 Aptitude Check</h3>
                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold" style={{ color: '#0a66c2' }}>
                    {result.aptitudeScore.correct}/{result.aptitudeScore.total}
                  </div>
                  <div
                    className="flex-1 h-1.5 rounded-full"
                    style={{ background: 'rgba(0,0,0,0.07)' }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${result.aptitudeScore.percent}%`,
                        background: 'linear-gradient(90deg, #004182, #0a66c2)',
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-stone-500">
                    {result.aptitudeScore.percent}%
                  </span>
                </div>
                <p className="text-xs text-stone-400 mt-2">
                  A quick reasoning check — separate from your interest scores above, this measures
                  problem-solving rather than preference.
                </p>
              </div>
            )}

            {/* Constraint Notes */}
            {result.constraintNotes?.length > 0 && (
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
                  {result.constraintNotes.map((note, i) => (
                    <li key={i} className="text-sm text-stone-700 leading-relaxed">
                      • {note}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* AI Insight */}
            {result.aiInsight && (
              <div
                className="rounded-xl p-5"
                style={{
                  background: 'rgba(10,102,194,0.08)',
                  border: '1px solid rgba(10,102,194,0.2)',
                }}
              >
                <h3 className="text-sm font-semibold text-blue-600 mb-2">{t('quiz.aiInsight')}</h3>
                <p className="text-sm text-stone-700 leading-relaxed mb-4">
                  {result.aiInsight.insight}
                </p>
                {result.aiInsight.aiRecommendations?.length > 0 && (
                  <div className="space-y-3">
                    {result.aiInsight.aiRecommendations.map((rec, i) => (
                      <div
                        key={i}
                        className="pb-3"
                        style={{
                          borderBottom:
                            i < result.aiInsight.aiRecommendations.length - 1
                              ? '1px solid rgba(10,102,194,0.15)'
                              : 'none',
                        }}
                      >
                        <p className="text-sm font-medium text-stone-800 mb-1">
                          {i + 1}. {rec.courseName}
                        </p>
                        <p className="text-sm text-stone-500">{rec.reason}</p>
                        <p className="text-xs text-stone-400 mt-0.5">
                          Career paths: {rec.careerPaths}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => navigate('/student')}
              className="text-white font-medium rounded-xl w-full py-3 text-sm transition-all"
              style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
            >
              {t('quiz.backToDashboard')}
            </button>
          </div>
        </div>
      </>
    )

  if (!q)
    return (
      <>
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: '#eef3f8' }}
        >
          <p className="text-stone-400 text-sm">{t('quiz.loading')}</p>
        </div>
      </>
    )

  return (
    <>
      <div className="min-h-screen py-10 px-4" style={{ background: '#eef3f8' }}>
        <div className="max-w-[600px] mx-auto">
          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-stone-500">
                {t('quiz.question')} {current + 1} {t('quiz.of')} {total}
              </span>
              <span className="font-semibold text-blue-400">
                {progress}
                {t('quiz.complete')}
              </span>
            </div>
            <div className="rounded-full h-1.5" style={{ background: 'rgba(0,0,0,0.07)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #004182, #0a66c2)',
                }}
              />
            </div>
          </div>

          {/* Question card */}
          <div className="rounded-2xl p-8 mb-5" style={card}>
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide text-blue-400"
              style={{
                background: 'rgba(59,130,246,0.12)',
                border: '1px solid rgba(59,130,246,0.2)',
              }}
            >
              {q.questionType === 'Aptitude'
                ? '🧠 Aptitude Check'
                : q.questionType === 'Constraint'
                  ? '🎯 Planning Your Fit'
                  : q.category}
            </span>
            <p className="text-lg font-semibold text-stone-800 leading-relaxed mt-3 mb-6">
              {q.questionText}
            </p>
            <div className="flex flex-col gap-3">
              {q.options?.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSelect(opt.id)}
                  className="w-full rounded-xl px-5 py-4 text-left text-sm font-medium transition-all"
                  style={
                    answers[q.id] === opt.id
                      ? {
                          background: 'rgba(10,102,194,0.08)',
                          border: '2px solid rgba(10,102,194,0.5)',
                          color: '#1c1917',
                        }
                      : {
                          background: 'rgba(0,0,0,0.02)',
                          border: '2px solid rgba(0,0,0,0.07)',
                          color: '#78716c',
                        }
                  }
                >
                  {opt.optionText}
                </button>
              ))}
            </div>
          </div>

          {/* Nav buttons */}
          <div className="flex justify-between gap-3">
            <button
              onClick={() => setCurrent(Math.max(0, current - 1))}
              disabled={current === 0}
              className="rounded-lg px-5 py-2 text-sm font-medium transition-colors disabled:opacity-40 text-stone-700"
              style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)' }}
            >
              {t('quiz.previous')}
            </button>
            {current < total - 1 ? (
              <button
                onClick={() => setCurrent(current + 1)}
                disabled={!answers[q.id]}
                className="text-white font-medium rounded-lg px-5 py-2 text-sm transition-all disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
              >
                {t('quiz.next')}
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="text-white font-medium rounded-lg px-5 py-2 text-sm transition-all disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
              >
                {submitting ? t('quiz.submitting') : t('quiz.submit')}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
