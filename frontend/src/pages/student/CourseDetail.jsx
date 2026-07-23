import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getCourse } from '../../api/courses'
const CAT_COLORS = {
  Engineering: { bg: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: 'rgba(59,130,246,0.25)' },
  Medicine: { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  Arts: { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
  Commerce: { bg: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: 'rgba(139,92,246,0.25)' },
  Science: { bg: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: 'rgba(6,182,212,0.25)' },
  Law: { bg: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  Design: { bg: 'rgba(236,72,153,0.15)', color: '#f472b6', border: 'rgba(236,72,153,0.25)' },
}
const catLabel = (val) => {
  const map = {
    1: 'Engineering',
    2: 'Medicine',
    3: 'Arts',
    4: 'Commerce',
    5: 'Science',
    6: 'Law',
    7: 'Design',
  }
  return map[val] ?? String(val)
}

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}

export default function CourseDetail() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state || {}
  const [course, setCourse] = useState(null)

  useEffect(() => {
    if (state.courseId) {
      getCourse(state.courseId)
        .then((r) => setCourse(r.data))
        .catch(() => {})
    }
  }, [state.courseId])

  if (!course)
    return (
      <>
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: '#eef3f8' }}
        >
          <p className="text-stone-400 text-sm">Loading course details...</p>
        </div>
      </>
    )

  const label = catLabel(course.category)
  const clr = CAT_COLORS[label] || {
    bg: 'rgba(100,116,139,0.15)',
    color: '#94a3b8',
    border: 'rgba(100,116,139,0.25)',
  }

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      {/* Hero */}
      <div
        className="overflow-hidden relative"
        style={{
          background: 'linear-gradient(135deg, #004182 0%, #0a66c2 60%, #0077b5 100%)',
          borderBottom: '1px solid rgba(10,102,194,0.3)',
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background: 'radial-gradient(circle at 80% 50%, rgba(10,102,194,0.5), transparent 60%)',
          }}
        />
        <div className="max-w-5xl mx-auto px-6 py-10 relative z-10">
          <button
            onClick={() => navigate(-1)}
            className="text-stone-500 text-sm mb-4 flex items-center gap-1 hover:text-stone-800 transition-colors"
          >
            ← Back
          </button>
          <div className="flex items-start gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{
                    background: clr.bg,
                    color: clr.color,
                    border: `1px solid ${clr.border}`,
                  }}
                >
                  {label}
                </span>
                {state.matchPercent && (
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full text-blue-400"
                    style={{
                      background: 'rgba(59,130,246,0.15)',
                      border: '1px solid rgba(59,130,246,0.3)',
                    }}
                  >
                    {state.matchPercent}% match
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-bold text-white">{course.name}</h1>
              {course.stream && (
                <p className="text-stone-500 mt-1 text-sm">Stream: {course.stream}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-5">
        {/* Overview */}
        {course.description && (
          <div className="rounded-xl p-5" style={card}>
            <h2 className="text-sm font-semibold text-stone-800 mb-3">Overview</h2>
            <p className="text-sm text-stone-500 leading-relaxed">{course.description}</p>
          </div>
        )}

        {/* Salary & Stream */}
        <div className="grid grid-cols-2 gap-4">
          {course.salaryRange && (
            <div
              className="rounded-xl p-5 flex flex-col gap-1"
              style={{ ...card, borderLeftWidth: 3, borderLeftColor: '#10b981' }}
            >
              <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                Expected Salary
              </p>
              <p className="text-xl font-bold text-emerald-400">{course.salaryRange}</p>
            </div>
          )}
          {course.stream && (
            <div
              className="rounded-xl p-5 flex flex-col gap-1"
              style={{ ...card, borderLeftWidth: 3, borderLeftColor: '#3b82f6' }}
            >
              <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                Plus Two Stream
              </p>
              <p className="text-xl font-bold text-blue-400">{course.stream}</p>
            </div>
          )}
        </div>

        {/* Colleges */}
        {course.colleges?.length > 0 && (
          <div className="rounded-xl" style={card}>
            <div className="px-5 pt-5 pb-2">
              <h2 className="text-sm font-semibold text-stone-800">Top Colleges</h2>
            </div>
            <div className="px-5 pb-5">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ background: 'rgba(0,0,0,0.02)' }}>
                      {['Rank', 'College', 'Location'].map((h) => (
                        <th
                          key={h}
                          className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-4 py-2.5 text-left"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {course.colleges
                      .sort((a, b) => a.ranking - b.ranking)
                      .map((col, i) => (
                        <tr
                          key={i}
                          className="transition-colors"
                          style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background = 'rgba(59,130,246,0.05)')
                          }
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <td className="px-4 py-3">
                            <span
                              className="text-xs font-bold px-2 py-0.5 rounded text-amber-400"
                              style={{
                                background: 'rgba(251,191,36,0.12)',
                                border: '1px solid rgba(251,191,36,0.2)',
                              }}
                            >
                              #{col.ranking}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-stone-800">
                            {col.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-stone-500">{col.location}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => navigate('/student/quiz')}
          className="text-white font-medium rounded-xl px-5 py-2.5 text-sm"
          style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
        >
          Take Quiz to Check Fit
        </button>
      </div>
    </div>
  )
}
