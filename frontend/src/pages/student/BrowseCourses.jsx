import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Fuse from 'fuse.js'
import { getCourses } from '../../api/courses'
const CAT_COLORS = {
  Engineering: { bg: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: 'rgba(59,130,246,0.25)' },
  Medicine: { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  Arts: { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
  Commerce: { bg: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: 'rgba(139,92,246,0.25)' },
  Science: { bg: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: 'rgba(6,182,212,0.25)' },
  Law: { bg: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  Design: { bg: 'rgba(236,72,153,0.15)', color: '#f472b6', border: 'rgba(236,72,153,0.25)' },
}
const CATEGORIES = [
  'All',
  'Engineering',
  'Medicine',
  'Arts',
  'Commerce',
  'Science',
  'Law',
  'Design',
]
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
  return map[val] ?? val
}

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const fuseOptions = { keys: ['name', 'description', 'stream'], threshold: 0.35 }

export default function BrowseCourses() {
  const [courses, setCourses] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const navigate = useNavigate()

  useEffect(() => {
    getCourses().then((r) => setCourses(r.data))
  }, [])

  const byCategory =
    filter === 'All' ? courses : courses.filter((c) => catLabel(c.category) === filter)
  const fuse = useMemo(() => new Fuse(byCategory, fuseOptions), [byCategory])
  const displayed = query.trim() ? fuse.search(query.trim()).map((r) => r.item) : byCategory

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-stone-800">Browse Courses</h1>
            <span
              className="text-xs font-medium px-2.5 py-1 rounded-full text-blue-400"
              style={{
                background: 'rgba(59,130,246,0.12)',
                border: '1px solid rgba(59,130,246,0.2)',
              }}
            >
              {displayed.length} courses
            </span>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses..."
            className="rounded-lg px-3 py-2 text-sm text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50 w-full sm:w-64"
            style={{ background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)' }}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-10">
        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className="rounded-full px-4 py-1.5 text-sm font-medium transition-all"
              style={
                filter === cat
                  ? { background: 'linear-gradient(135deg, #004182, #0a66c2)', color: 'white' }
                  : {
                      background: 'rgba(0,0,0,0.04)',
                      color: '#78716c',
                      border: '1px solid rgba(0,0,0,0.07)',
                    }
              }
            >
              {cat}
            </button>
          ))}
        </div>

        {displayed.length === 0 ? (
          <div className="rounded-2xl p-12 text-center" style={card}>
            <p className="text-stone-400">No courses found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayed.map((c) => {
              const label = catLabel(c.category)
              const clr = CAT_COLORS[label] || {
                bg: 'rgba(100,116,139,0.15)',
                color: '#94a3b8',
                border: 'rgba(100,116,139,0.25)',
              }
              return (
                <div
                  key={c.id}
                  className="rounded-xl p-5 flex flex-col gap-3 cursor-pointer transition-all"
                  style={{ ...card }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#eef3f8'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(10,102,194,0.12)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#ffffff'
                    e.currentTarget.style.transform = 'none'
                    e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.07)'
                  }}
                  onClick={() => navigate('/student/course', { state: { courseId: c.id } })}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-stone-800 leading-tight">{c.name}</h3>
                    <span
                      className="text-xs font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap"
                      style={{
                        background: clr.bg,
                        color: clr.color,
                        border: `1px solid ${clr.border}`,
                      }}
                    >
                      {label}
                    </span>
                  </div>
                  {c.description && (
                    <p className="text-xs text-stone-400 leading-relaxed line-clamp-2">
                      {c.description}
                    </p>
                  )}
                  {c.salaryRange && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-stone-400">Salary:</span>
                      <span className="text-xs font-medium text-stone-700">{c.salaryRange}</span>
                    </div>
                  )}
                  {c.colleges?.length > 0 && (
                    <p className="text-xs text-stone-400 truncate">
                      {c.colleges.map((x) => x.name).join(', ')}
                    </p>
                  )}
                  <div className="mt-auto pt-1">
                    <span className="text-xs font-medium text-blue-400">View Details →</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
