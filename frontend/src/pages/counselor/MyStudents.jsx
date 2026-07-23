import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getMyStudents, addRecommendation, getRecommendations } from '../../api/counselor'
import { getStudentResults } from '../../api/quiz'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const inputStyle = { background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)', color: '#1c1917' }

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

export default function MyStudents() {
  const location = useLocation()
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState(null)
  const [activeTab, setActiveTab] = useState('results')
  const [quizResults, setQuizResults] = useState([])
  const [recs, setRecs] = useState([])
  const [text, setText] = useState('')
  const [loadingResults, setLoadingResults] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  // track which student IDs have a new quiz since counselor's last rec
  const [newQuizStudentIds, setNewQuizStudentIds] = useState(new Set())

  useEffect(() => {
    getMyStudents().then((r) => {
      const list = r.data
      setStudents(list)
      const preSelectId = location.state?.preSelectId
      if (preSelectId) {
        const match = list.find((s) => s.id === preSelectId)
        if (match) selectStudent(match)
      }
    })
  }, [])

  const selectStudent = async (s) => {
    setSelected(s)
    setActiveTab('results')
    setQuizResults([])
    setRecs([])
    setText('')
    setLoadingResults(true)
    try {
      const [resultsRes, recsRes] = await Promise.all([
        getStudentResults(s.id),
        getRecommendations(s.id),
      ])
      setQuizResults(resultsRes.data)
      setRecs(recsRes.data)
      const myRec = recsRes.data.find((r) => r.counselorName === user.fullName)
      setText(myRec?.recommendation ?? '')

      // mark sidebar dot if student retook quiz after counselor's last rec
      const latestQuiz = resultsRes.data[0]
      if (latestQuiz && myRec && new Date(latestQuiz.takenAt) > new Date(myRec.createdAt)) {
        setNewQuizStudentIds((prev) => new Set([...prev, s.id]))
      } else {
        setNewQuizStudentIds((prev) => {
          const next = new Set(prev)
          next.delete(s.id)
          return next
        })
      }
    } finally {
      setLoadingResults(false)
    }
  }

  const handleSaveRec = async () => {
    if (!text.trim()) return
    setSaving(true)
    try {
      await addRecommendation(selected.id, text)
      toast.success('Recommendation saved!')
      const res = await getRecommendations(selected.id)
      setRecs(res.data)
      // clear the dot for this student after saving
      setNewQuizStudentIds((prev) => {
        const next = new Set(prev)
        next.delete(selected.id)
        return next
      })
    } finally {
      setSaving(false)
    }
  }

  const latestResult = quizResults[0] ?? null
  const myRec = recs.find((r) => r.counselorName === user.fullName) ?? null
  const otherRecs = recs.filter((r) => r.counselorName !== user.fullName)
  const filteredStudents = students.filter(
    (s) =>
      s.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase())
  )

  // true when student retook quiz after counselor's last saved recommendation
  const studentRetookAfterRec =
    latestResult && myRec && new Date(latestResult.takenAt) > new Date(myRec.createdAt)

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <h1 className="text-xl font-semibold text-stone-800">My Students</h1>
          <span
            className="text-xs font-medium px-2.5 py-1 rounded-full text-teal-400"
            style={{
              background: 'rgba(20,184,166,0.12)',
              border: '1px solid rgba(20,184,166,0.2)',
            }}
          >
            {students.length} assigned
          </span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-5 items-start">
          {/* Sidebar */}
          <div className="rounded-xl overflow-hidden" style={card}>
            <div className="p-3" style={{ borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50"
                style={inputStyle}
              />
            </div>
            <div style={{ maxHeight: 'calc(100vh - 280px)', overflowY: 'auto' }}>
              {filteredStudents.length === 0 ? (
                <div className="px-4 py-8 text-center text-stone-400 text-sm">
                  No students found.
                </div>
              ) : (
                filteredStudents.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => selectStudent(s)}
                    className="px-4 py-3 cursor-pointer flex items-center gap-3 transition-all"
                    style={
                      selected?.id === s.id
                        ? { background: 'rgba(10,102,194,0.08)', borderLeft: '3px solid #0a66c2' }
                        : { borderLeft: '3px solid transparent' }
                    }
                    onMouseEnter={(e) => {
                      if (selected?.id !== s.id)
                        e.currentTarget.style.background = 'rgba(0,0,0,0.03)'
                    }}
                    onMouseLeave={(e) => {
                      if (selected?.id !== s.id) e.currentTarget.style.background = 'transparent'
                    }}
                  >
                    <div className="relative flex-shrink-0">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                      >
                        {s.fullName?.charAt(0)?.toUpperCase()}
                      </div>
                      {/* orange dot — new quiz since last rec */}
                      {newQuizStudentIds.has(s.id) && (
                        <span
                          className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white"
                          style={{ background: '#f59e0b' }}
                          title="Retook quiz since your last recommendation"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-stone-800 truncate">
                        {s.fullName}
                      </div>
                      <div className="text-xs text-stone-400 truncate">{s.email}</div>
                    </div>
                    {newQuizStudentIds.has(s.id) && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0"
                        style={{
                          background: 'rgba(245,158,11,0.2)',
                          color: '#fbbf24',
                          border: '1px solid rgba(245,158,11,0.3)',
                        }}
                      >
                        NEW
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Detail panel */}
          <div>
            {!selected ? (
              <div className="rounded-xl flex items-center justify-center h-64" style={card}>
                <p className="text-stone-400 text-sm">Select a student to view their details.</p>
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden" style={card}>
                {/* Student header */}
                <div
                  className="p-5 flex items-center gap-4 relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, #004182 0%, #0a66c2 60%, #0077b5 100%)',
                    borderBottom: '1px solid rgba(10,102,194,0.3)',
                  }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none opacity-20"
                    style={{
                      background:
                        'radial-gradient(circle at 80% 50%, rgba(10,102,194,0.3), transparent 60%)',
                    }}
                  />
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0 relative z-10"
                    style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                  >
                    {selected.fullName?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0 relative z-10">
                    <div className="text-white font-semibold">{selected.fullName}</div>
                    <div className="text-white/70 text-sm truncate">{selected.email}</div>
                  </div>
                  <span
                    className="text-xs font-medium px-2.5 py-1 rounded-full relative z-10"
                    style={statusBadge(selected.status)}
                  >
                    {selected.status}
                  </span>
                </div>

                {/* Tabs */}
                <div
                  className="flex px-5 gap-1"
                  style={{ borderBottom: '1px solid rgba(0,0,0,0.07)' }}
                >
                  {['results', 'recommendations'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className="px-4 py-3 text-sm font-medium transition-colors capitalize flex items-center gap-1.5"
                      style={
                        activeTab === tab
                          ? { borderBottom: '2px solid #0a66c2', color: '#0a66c2' }
                          : { borderBottom: '2px solid transparent', color: '#78716c' }
                      }
                    >
                      {tab === 'results' ? 'Quiz Results' : 'Recommendations'}
                      {tab === 'results' && quizResults.length > 0 && (
                        <span
                          className="text-xs font-semibold px-1.5 py-0.5 rounded-full"
                          style={{ background: 'rgba(0,0,0,0.05)', color: '#78716c' }}
                        >
                          {quizResults.length}
                        </span>
                      )}
                      {tab === 'recommendations' && recs.length > 0 && (
                        <span
                          className="text-xs font-semibold px-1.5 py-0.5 rounded-full"
                          style={{ background: 'rgba(0,0,0,0.05)', color: '#78716c' }}
                        >
                          {recs.length}
                        </span>
                      )}
                      {/* dot on Recommendations tab when advice is outdated */}
                      {tab === 'recommendations' && studentRetookAfterRec && (
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: '#f59e0b' }}
                        />
                      )}
                    </button>
                  ))}
                </div>

                <div className="px-5 py-5">
                  {/* Results tab */}
                  {activeTab === 'results' && (
                    <>
                      {loadingResults ? (
                        <div className="text-center py-8 text-stone-400 text-sm">
                          Loading results...
                        </div>
                      ) : !latestResult ? (
                        <div className="text-center py-8 text-stone-400 text-sm">
                          This student hasn&apos;t taken the quiz yet.
                        </div>
                      ) : (
                        <>
                          {/* Banner: student retook quiz after counselor's rec */}
                          {studentRetookAfterRec && (
                            <div
                              className="rounded-xl px-4 py-3 mb-5 flex items-start gap-3"
                              style={{
                                background: 'rgba(245,158,11,0.1)',
                                border: '1px solid rgba(245,158,11,0.3)',
                              }}
                            >
                              <span className="text-lg flex-shrink-0">⚠️</span>
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-amber-300">
                                  Student retook the quiz
                                </p>
                                <p className="text-xs text-amber-200/70 mt-0.5">
                                  New quiz on{' '}
                                  <strong>
                                    {new Date(latestResult.takenAt).toLocaleDateString()}
                                  </strong>{' '}
                                  — after your recommendation on{' '}
                                  <strong>{new Date(myRec.createdAt).toLocaleDateString()}</strong>.
                                  Results below are updated.
                                </p>
                              </div>
                              <button
                                onClick={() => setActiveTab('recommendations')}
                                className="text-xs font-semibold px-3 py-1.5 rounded-lg flex-shrink-0 transition-colors"
                                style={{
                                  background: 'rgba(245,158,11,0.2)',
                                  color: '#fbbf24',
                                  border: '1px solid rgba(245,158,11,0.3)',
                                }}
                              >
                                Update Advice →
                              </button>
                            </div>
                          )}

                          <div className="flex justify-between items-center mb-5">
                            <span className="text-sm text-stone-400">
                              Latest · {new Date(latestResult.takenAt).toLocaleDateString()}
                              {quizResults.length > 1 && (
                                <span className="ml-2 text-xs text-stone-400">
                                  (attempt {quizResults.length} of {quizResults.length})
                                </span>
                              )}
                            </span>
                            {quizResults.length > 1 && (
                              <span
                                className="text-xs font-medium px-2.5 py-1 rounded-full text-stone-500"
                                style={{
                                  background: 'rgba(0,0,0,0.04)',
                                  border: '1px solid rgba(0,0,0,0.08)',
                                }}
                              >
                                {quizResults.length} attempts
                              </span>
                            )}
                          </div>

                          {latestResult.categoryScores?.length > 0 && (
                            <div className="mb-5">
                              <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
                                Interest Profile
                              </h4>
                              {latestResult.categoryScores.map((s) => (
                                <div key={s.category} className="mb-3">
                                  <div className="flex justify-between text-sm mb-1.5">
                                    <span className="text-stone-700 font-medium">{s.category}</span>
                                    <span className="text-stone-400">{s.matchPercent}%</span>
                                  </div>
                                  <div
                                    className="h-1.5 rounded-full"
                                    style={{ background: 'rgba(0,0,0,0.07)' }}
                                  >
                                    <div
                                      className="h-full rounded-full transition-all"
                                      style={{
                                        width: `${s.matchPercent}%`,
                                        background: 'linear-gradient(90deg, #004182, #0a66c2)',
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {latestResult.recommendations?.length > 0 && (
                            <div>
                              <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
                                Recommended Courses
                              </h4>
                              {latestResult.recommendations.map((rec, i) => (
                                <div
                                  key={i}
                                  className="rounded-xl p-4 mb-3"
                                  style={{
                                    background: 'rgba(10,102,194,0.06)',
                                    borderLeft: '3px solid #0a66c2',
                                  }}
                                >
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-sm font-medium text-stone-800">
                                      {rec.courseName}
                                    </span>
                                    <span
                                      className="text-xs font-medium px-2 py-0.5 rounded-full text-blue-600"
                                      style={{
                                        background: 'rgba(10,102,194,0.1)',
                                        border: '1px solid rgba(10,102,194,0.2)',
                                      }}
                                    >
                                      {rec.matchPercent}%
                                    </span>
                                  </div>
                                  <div className="text-xs text-stone-400">{rec.salaryRange}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}

                  {/* Recommendations tab */}
                  {activeTab === 'recommendations' && (
                    <>
                      {/* Warning banner when advice is outdated */}
                      {studentRetookAfterRec && (
                        <div
                          className="rounded-xl px-4 py-3 mb-5 flex items-start gap-3"
                          style={{
                            background: 'rgba(245,158,11,0.1)',
                            border: '1px solid rgba(245,158,11,0.3)',
                          }}
                        >
                          <span className="text-lg flex-shrink-0">⚠️</span>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-amber-300">
                              Your advice may be outdated
                            </p>
                            <p className="text-xs text-amber-200/70 mt-0.5">
                              {selected.fullName} retook the quiz on{' '}
                              <strong>{new Date(latestResult.takenAt).toLocaleDateString()}</strong>
                              . Their top match is now{' '}
                              <strong>
                                {latestResult.recommendations?.[0]?.courseName ?? '—'}
                              </strong>
                              . Update your recommendation based on the latest results.
                            </p>
                          </div>
                          <button
                            onClick={() => setActiveTab('results')}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg flex-shrink-0"
                            style={{
                              background: 'rgba(245,158,11,0.2)',
                              color: '#fbbf24',
                              border: '1px solid rgba(245,158,11,0.3)',
                            }}
                          >
                            View Results →
                          </button>
                        </div>
                      )}

                      {/* Read-only view of saved recommendation */}
                      {myRec && (
                        <div className="mb-5">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                              Your Saved Recommendation
                            </h4>
                            <span className="text-xs text-stone-400">
                              Saved on {new Date(myRec.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div
                            className="rounded-xl p-4"
                            style={{
                              background: 'rgba(10,102,194,0.05)',
                              border: '1px solid rgba(10,102,194,0.15)',
                              borderLeft: '3px solid #0a66c2',
                            }}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <div
                                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                              >
                                {user.fullName?.charAt(0)?.toUpperCase()}
                              </div>
                              <span className="text-sm font-medium text-stone-800">
                                {user.fullName}
                              </span>
                              <span
                                className="text-xs px-2 py-0.5 rounded-full text-blue-600"
                                style={{
                                  background: 'rgba(10,102,194,0.1)',
                                  border: '1px solid rgba(10,102,194,0.2)',
                                }}
                              >
                                You
                              </span>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap">
                              {myRec.recommendation}
                            </p>
                          </div>
                        </div>
                      )}

                      <div
                        className="mb-6"
                        style={
                          myRec
                            ? { borderTop: '1px solid rgba(0,0,0,0.07)', paddingTop: '1.25rem' }
                            : {}
                        }
                      >
                        <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
                          {myRec ? 'Edit Recommendation' : 'Write Recommendation'}
                        </h4>
                        <textarea
                          rows={4}
                          placeholder="Write your course recommendation or career advice..."
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          className="w-full rounded-lg text-sm px-3 py-2.5 text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50 resize-none mb-3"
                          style={inputStyle}
                        />
                        <button
                          onClick={handleSaveRec}
                          disabled={saving || !text.trim()}
                          className="text-white rounded-xl px-5 py-2 text-sm font-medium transition-all disabled:opacity-50"
                          style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                        >
                          {saving
                            ? 'Saving...'
                            : myRec
                              ? 'Update Recommendation'
                              : 'Save Recommendation'}
                        </button>
                      </div>

                      {otherRecs.length > 0 && (
                        <>
                          <div
                            className="mb-5"
                            style={{ borderTop: '1px solid rgba(0,0,0,0.07)' }}
                          />
                          <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
                            Other Counselors
                          </h4>
                          {otherRecs.map((r, i) => (
                            <div
                              key={i}
                              className="rounded-xl p-4 mb-3 flex gap-3"
                              style={{
                                background: 'rgba(0,0,0,0.02)',
                                border: '1px solid rgba(0,0,0,0.06)',
                              }}
                            >
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                style={{ background: 'rgba(120,113,108,0.4)' }}
                              >
                                {r.counselorName?.charAt(0)?.toUpperCase()}
                              </div>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-stone-700 mb-1">
                                  {r.counselorName}
                                </div>
                                <p className="text-sm text-stone-500 leading-relaxed">
                                  {r.recommendation}
                                </p>
                                <p className="text-xs text-stone-400 mt-1.5">
                                  {new Date(r.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
