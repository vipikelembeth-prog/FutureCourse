import { useState } from 'react'
import { searchColleges } from '../../api/colleges'
import toast from 'react-hot-toast'

const COURSES = ['Engineering', 'Medicine', 'Law', 'Design', 'Commerce', 'Arts', 'Science']
const STATES = [
  'All India',
  'Delhi',
  'Maharashtra',
  'Karnataka',
  'Tamil Nadu',
  'Uttar Pradesh',
  'West Bengal',
  'Telangana',
  'Gujarat',
  'Rajasthan',
  'Kerala',
  'Punjab',
]
const EXAMS = ['JEE Main', 'JEE Advanced', 'NEET', 'CLAT', 'CAT', 'CUET', 'NIFT', 'NID']
const TYPES = ['Government', 'Private', 'Deemed', 'Central University']

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const inputCls =
  'w-full rounded-lg px-3 py-2 text-sm text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50 transition-colors'
const inputStyle = { background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)' }

export default function CollegeFinder() {
  const [form, setForm] = useState({ course: '', state: '', exam: '', type: '', query: '' })
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!form.course) {
      toast.error('Please select a course.')
      return
    }
    setLoading(true)
    try {
      const res = await searchColleges(form)
      setColleges(res.data)
      if (!res.data?.length) toast('No colleges found for these filters.', { icon: '🔍' })
    } catch {
      toast.error('Search failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-5xl mx-auto">
          <h1 className="text-xl font-semibold text-stone-800">College Finder</h1>
          <p className="text-sm text-stone-400 mt-0.5">
            AI-powered college search tailored to your interests
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-10">
        {/* Search form */}
        <form onSubmit={handleSearch} className="rounded-xl p-6 mb-6" style={card}>
          <h2 className="text-sm font-semibold text-stone-800 mb-4">Search Filters</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-stone-500">Course *</label>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className={inputCls}
                style={inputStyle}
                required
              >
                <option value="">Select course</option>
                {COURSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-stone-500">State</label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className={inputCls}
                style={inputStyle}
              >
                <option value="">Any state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-stone-500">Entrance Exam</label>
              <select
                value={form.exam}
                onChange={(e) => setForm({ ...form, exam: e.target.value })}
                className={inputCls}
                style={inputStyle}
              >
                <option value="">Any exam</option>
                {EXAMS.map((ex) => (
                  <option key={ex}>{ex}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-stone-500">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputCls}
                style={inputStyle}
              >
                <option value="">Any type</option>
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-2 md:col-span-2">
              <label className="text-xs font-medium text-stone-500">Specific Request</label>
              <input
                value={form.query}
                onChange={(e) => setForm({ ...form, query: e.target.value })}
                placeholder="e.g. highest ranked, low fees, hostel available..."
                className={inputCls}
                style={inputStyle}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="text-white font-semibold rounded-xl px-6 py-2.5 text-sm transition-all disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
          >
            {loading ? 'Searching...' : 'Find Colleges'}
          </button>
        </form>

        {loading && (
          <div className="flex flex-col items-center py-16">
            <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mb-4" />
            <p className="text-sm text-stone-400">AI is searching top colleges...</p>
          </div>
        )}

        {!loading && colleges.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {colleges.map((col, i) => (
              <div
                key={i}
                className="rounded-xl p-5 flex flex-col gap-3 transition-all"
                style={card}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#eef3f8'
                  e.currentTarget.style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#ffffff'
                  e.currentTarget.style.transform = 'none'
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded text-amber-400"
                        style={{
                          background: 'rgba(251,191,36,0.12)',
                          border: '1px solid rgba(251,191,36,0.2)',
                        }}
                      >
                        #{i + 1}
                      </span>
                      {col.type && (
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded-full text-blue-400"
                          style={{
                            background: 'rgba(59,130,246,0.12)',
                            border: '1px solid rgba(59,130,246,0.2)',
                          }}
                        >
                          {col.type}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-stone-800">{col.name}</h3>
                    {col.location && (
                      <p className="text-xs text-stone-400 mt-0.5">{col.location}</p>
                    )}
                  </div>
                </div>
                {col.description && (
                  <p className="text-xs text-stone-500 leading-relaxed">{col.description}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {col.exams?.map((ex, j) => (
                    <span
                      key={j}
                      className="text-xs text-blue-600 px-2 py-0.5 rounded-full"
                      style={{
                        background: 'rgba(10,102,194,0.12)',
                        border: '1px solid rgba(10,102,194,0.2)',
                      }}
                    >
                      {ex}
                    </span>
                  ))}
                  {col.fees && (
                    <span
                      className="text-xs text-emerald-400 px-2 py-0.5 rounded-full"
                      style={{
                        background: 'rgba(16,185,129,0.1)',
                        border: '1px solid rgba(16,185,129,0.2)',
                      }}
                    >
                      {col.fees}
                    </span>
                  )}
                </div>
                {col.nirf && (
                  <p className="text-xs text-stone-400">
                    NIRF Rank: <span className="text-stone-700 font-medium">{col.nirf}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
