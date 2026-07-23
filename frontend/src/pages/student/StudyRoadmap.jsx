import { useEffect, useState } from 'react'
import { getRoadmap } from '../../api/roadmap'
const PHASE_COLORS = [
  { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.25)' },
  { color: '#0a66c2', bg: 'rgba(10,102,194,0.12)', border: 'rgba(10,102,194,0.25)' },
  { color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)' },
  { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)' },
]

const LEVEL_STYLE = {
  'Entry Level': { bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  'Mid Level': { bg: 'rgba(59,130,246,0.12)', color: '#60a5fa', border: 'rgba(59,130,246,0.25)' },
  'Senior Level': {
    bg: 'rgba(10,102,194,0.12)',
    color: '#0a66c2',
    border: 'rgba(10,102,194,0.25)',
  },
  'Any Level': { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
}

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}

export default function StudyRoadmap() {
  const [roadmap, setRoadmap] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getRoadmap()
      .then((r) => setRoadmap(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Unable to load roadmap.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-5xl mx-auto">
          <h1 className="text-xl font-semibold text-stone-800">Study Roadmap</h1>
          <p className="text-sm text-stone-400 mt-0.5">
            AI-generated personalised learning path + career job targets
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-10">
        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mb-4" />
            <p className="text-sm text-stone-400">Generating your roadmap...</p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl p-12 text-center" style={card}>
            <div className="text-5xl mb-4">🗺️</div>
            <p className="text-base text-stone-500 mb-2">{error}</p>
            <p className="text-sm text-stone-400">
              Take the quiz first to generate your personalised roadmap.
            </p>
          </div>
        )}

        {roadmap && (
          <>
            {/* Header card */}
            <div
              className="rounded-2xl p-6 mb-6 relative overflow-hidden"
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
                  Your Career Path
                </p>
                <h2 className="text-2xl font-bold text-white">{roadmap.careerGoal}</h2>
                {roadmap.summary && (
                  <p className="text-sm text-stone-700 mt-2 leading-relaxed max-w-2xl">
                    {roadmap.summary}
                  </p>
                )}
              </div>
            </div>

            {/* ── Phases ─────────────────────────────────────── */}
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">
              📚 Study Roadmap — 4 Phases
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
              {roadmap.phases?.map((phase, i) => {
                const clr = PHASE_COLORS[i % PHASE_COLORS.length]
                return (
                  <div key={i} className="rounded-xl overflow-hidden" style={card}>
                    <div
                      className="px-5 py-4 flex items-center gap-3"
                      style={{ background: clr.bg, borderBottom: `1px solid ${clr.border}` }}
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                        style={{ background: clr.color }}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-stone-800">{phase.title}</p>
                        <p className="text-xs mt-0.5" style={{ color: clr.color }}>
                          {phase.duration}
                        </p>
                      </div>
                    </div>
                    <div className="p-5 space-y-4">
                      {phase.steps?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">
                            Steps
                          </p>
                          <ul className="space-y-1.5">
                            {phase.steps.map((s, j) => (
                              <li key={j} className="flex items-start gap-2 text-sm text-stone-500">
                                <span
                                  className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
                                  style={{ background: clr.color }}
                                />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {phase.exams?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">
                            Key Exams
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {phase.exams.map((ex, j) => (
                              <span
                                key={j}
                                className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                                style={{
                                  background: clr.bg,
                                  color: clr.color,
                                  border: `1px solid ${clr.border}`,
                                }}
                              >
                                {ex}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {phase.skills?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">
                            Skills to Build
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {phase.skills.map((sk, j) => (
                              <span
                                key={j}
                                className="text-xs text-stone-500 px-2.5 py-0.5 rounded-full"
                                style={{
                                  background: 'rgba(0,0,0,0.04)',
                                  border: '1px solid rgba(0,0,0,0.07)',
                                }}
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ── Job Suggestions ────────────────────────────── */}
            {roadmap.jobs?.length > 0 && (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider">
                    💼 Jobs You Can Target
                  </h2>
                  <span
                    className="text-xs font-medium px-2.5 py-0.5 rounded-full text-blue-400"
                    style={{
                      background: 'rgba(59,130,246,0.12)',
                      border: '1px solid rgba(59,130,246,0.2)',
                    }}
                  >
                    {roadmap.jobs.length} roles
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {roadmap.jobs.map((job, i) => {
                    const lvl = LEVEL_STYLE[job.level] || LEVEL_STYLE['Any Level']
                    return (
                      <div
                        key={i}
                        className="rounded-xl p-5 flex flex-col gap-3 transition-all"
                        style={card}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#eef3f8'
                          e.currentTarget.style.transform = 'translateY(-2px)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#ffffff'
                          e.currentTarget.style.transform = 'none'
                        }}
                      >
                        {/* Title row */}
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-stone-800 leading-snug">
                            {job.title}
                          </h3>
                          <span
                            className="text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0"
                            style={{
                              background: lvl.bg,
                              color: lvl.color,
                              border: `1px solid ${lvl.border}`,
                            }}
                          >
                            {job.level}
                          </span>
                        </div>

                        {/* Salary */}
                        <div className="flex items-center gap-2">
                          <span className="text-lg">💰</span>
                          <span className="text-sm font-semibold text-emerald-400">
                            {job.salaryRange}
                          </span>
                        </div>

                        {/* Description */}
                        {job.description && (
                          <p className="text-xs text-stone-400 leading-relaxed">
                            {job.description}
                          </p>
                        )}

                        {/* Companies */}
                        {job.companies?.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
                              Top Hirers
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {job.companies.map((c, j) => (
                                <span
                                  key={j}
                                  className="text-xs px-2 py-0.5 rounded-md text-stone-700"
                                  style={{
                                    background: 'rgba(0,0,0,0.04)',
                                    border: '1px solid rgba(0,0,0,0.07)',
                                  }}
                                >
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Skills */}
                        {job.skills?.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
                              Key Skills
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {job.skills.map((sk, j) => (
                                <span
                                  key={j}
                                  className="text-xs px-2 py-0.5 rounded-md text-blue-400"
                                  style={{
                                    background: 'rgba(59,130,246,0.1)',
                                    border: '1px solid rgba(59,130,246,0.2)',
                                  }}
                                >
                                  {sk}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
