import { useEffect, useState, useMemo } from 'react'
import Fuse from 'fuse.js'
import { getCourses, createCourse, deleteCourse } from '../../api/courses'
import toast from 'react-hot-toast'

const empty = {
  name: '',
  description: '',
  category: 1,
  stream: '',
  salaryRange: '',
  colleges: [{ name: '', location: '', ranking: 1 }],
}
const fuseOptions = {
  keys: ['name', 'description', 'stream', 'category', 'colleges.name'],
  threshold: 0.35,
}

const CATEGORIES = [
  ['1', 'Engineering'],
  ['2', 'Medicine'],
  ['3', 'Arts'],
  ['4', 'Commerce'],
  ['5', 'Science'],
  ['6', 'Law'],
  ['7', 'Design'],
]
const CAT_COLORS = {
  Engineering: { bg: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: 'rgba(59,130,246,0.25)' },
  Medicine: { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  Arts: { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
  Commerce: { bg: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: 'rgba(139,92,246,0.25)' },
  Science: { bg: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: 'rgba(6,182,212,0.25)' },
  Law: { bg: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  Design: { bg: 'rgba(236,72,153,0.15)', color: '#f472b6', border: 'rgba(236,72,153,0.25)' },
}
const getCategoryLabel = (val) => CATEGORIES.find(([v]) => String(v) === String(val))?.[1] ?? val

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const inputCls =
  'w-full rounded-lg px-3 py-2 text-sm text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50 transition-colors'
const inputStyle = { background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)', color: '#1c1917' }

export default function ManageCourses() {
  const [courses, setCourses] = useState([])
  const [form, setForm] = useState(empty)
  const [showForm, setShowForm] = useState(false)
  const [query, setQuery] = useState('')

  const load = () => getCourses().then((r) => setCourses(r.data))
  useEffect(() => {
    load()
  }, [])

  const fuse = useMemo(() => new Fuse(courses, fuseOptions), [courses])
  const displayed = query.trim() ? fuse.search(query.trim()).map((r) => r.item) : courses

  const handleSubmit = async (e) => {
    e.preventDefault()
    await createCourse({ ...form, category: Number(form.category) })
    toast.success('Course added!')
    setForm(empty)
    setShowForm(false)
    load()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return
    await deleteCourse(id)
    toast.success('Course deleted.')
    load()
  }

  const updateCollege = (i, field, val) => {
    const cols = [...form.colleges]
    cols[i] = { ...cols[i], [field]: val }
    setForm({ ...form, colleges: cols })
  }

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div
          className="rounded-xl px-6 py-4 mb-6 flex flex-wrap items-center justify-between gap-4"
          style={card}
        >
          <h1 className="text-xl font-semibold text-stone-800">Manage Courses</h1>
          <div className="flex items-center gap-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses..."
              className={inputCls + ' w-full sm:w-64'}
              style={inputStyle}
            />
            <button
              onClick={() => setShowForm(!showForm)}
              className="font-medium rounded-lg px-4 py-2 text-sm transition-all"
              style={{
                background: showForm ? '#ffffff' : 'linear-gradient(135deg, #004182, #0a66c2)',
                border: showForm ? '1px solid rgba(0,0,0,0.12)' : 'none',
                color: showForm ? '#78716c' : 'white',
              }}
            >
              {showForm ? 'Cancel' : '+ Add Course'}
            </button>
          </div>
        </div>

        {/* Add form */}
        {showForm && (
          <div className="rounded-xl p-6 mb-6" style={card}>
            <h2 className="text-sm font-semibold text-stone-800 mb-4">Add New Course</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-stone-500">Course Name</label>
                  <input
                    className={inputCls}
                    style={inputStyle}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    placeholder="e.g. B.Tech Computer Science"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-stone-500">Stream</label>
                  <input
                    className={inputCls}
                    style={inputStyle}
                    value={form.stream}
                    onChange={(e) => setForm({ ...form, stream: e.target.value })}
                    required
                    placeholder="e.g. Science-PCM"
                  />
                </div>
                <div className="flex flex-col gap-1.5 col-span-2">
                  <label className="text-xs font-medium text-stone-500">Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    placeholder="Brief description..."
                    className={inputCls + ' resize-vertical min-h-[60px]'}
                    style={inputStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-stone-500">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputCls}
                    style={inputStyle}
                  >
                    {CATEGORIES.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-stone-500">Salary Range</label>
                  <input
                    className={inputCls}
                    style={inputStyle}
                    placeholder="e.g. ₹5L - ₹25L"
                    value={form.salaryRange}
                    onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2 col-span-2">
                  <label className="text-xs font-medium text-stone-500">Top Colleges</label>
                  {form.colleges.map((c, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        className={inputCls}
                        style={inputStyle}
                        placeholder="College name"
                        value={c.name}
                        onChange={(e) => updateCollege(i, 'name', e.target.value)}
                      />
                      <input
                        className={inputCls}
                        style={inputStyle}
                        placeholder="Location"
                        value={c.location}
                        onChange={(e) => updateCollege(i, 'location', e.target.value)}
                      />
                      <input
                        type="number"
                        className={inputCls}
                        style={inputStyle}
                        placeholder="Rank"
                        value={c.ranking}
                        onChange={(e) => updateCollege(i, 'ranking', Number(e.target.value))}
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        colleges: [...form.colleges, { name: '', location: '', ranking: 1 }],
                      })
                    }
                    className="w-fit rounded-lg px-3 py-1.5 text-sm text-stone-500 transition-colors"
                    style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)' }}
                  >
                    + Add College
                  </button>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="text-white font-medium rounded-lg px-4 py-2 text-sm transition-all"
                  style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
                >
                  Save Course
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg px-4 py-2 text-sm text-stone-500 transition-colors"
                  style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {query.trim() && (
          <p className="text-sm text-stone-400 mb-3">
            {displayed.length} result{displayed.length !== 1 ? 's' : ''} for &quot;{query}&quot;
          </p>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayed.map((c) => {
            const catLabel = getCategoryLabel(c.category)
            const clr = CAT_COLORS[catLabel] || {
              bg: 'rgba(100,116,139,0.15)',
              color: '#94a3b8',
              border: 'rgba(100,116,139,0.25)',
            }
            return (
              <div
                key={c.id}
                className="rounded-xl p-5 flex flex-col gap-3 transition-all hover:translate-y-[-2px]"
                style={{
                  background: '#ffffff',
                  border: '1px solid rgba(0,0,0,0.07)',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.07)')
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-sm font-semibold text-stone-800 leading-tight">{c.name}</h3>
                    <span
                      className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full w-fit"
                      style={{
                        background: clr.bg,
                        color: clr.color,
                        border: `1px solid ${clr.border}`,
                      }}
                    >
                      {catLabel}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-xs font-medium rounded-md px-2 py-1 transition-colors text-red-400 flex-shrink-0"
                    style={{
                      background: 'rgba(239,68,68,0.1)',
                      border: '1px solid rgba(239,68,68,0.2)',
                    }}
                  >
                    Delete
                  </button>
                </div>
                {c.description && (
                  <p className="text-xs text-stone-400 leading-relaxed line-clamp-2">
                    {c.description}
                  </p>
                )}
                <p className="text-xs font-medium text-stone-700">
                  {c.salaryRange || 'Salary: N/A'}
                </p>
                {c.colleges?.length > 0 && (
                  <p className="text-xs text-stone-400 truncate">
                    {c.colleges.map((x) => x.name).join(', ')}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        {displayed.length === 0 && (
          <div className="rounded-xl p-12 text-center mt-4" style={card}>
            <p className="text-stone-400 text-sm">
              {query.trim()
                ? 'No courses match your search.'
                : 'No courses yet. Add your first course above.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
