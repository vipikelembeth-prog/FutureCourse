import { useEffect, useState } from 'react'
import { getAllResults } from '../../api/quiz'
const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}

export default function ViewResults() {
  const [results, setResults] = useState([])
  useEffect(() => {
    getAllResults().then((r) => setResults(r.data))
  }, [])

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <h1 className="text-xl font-semibold text-stone-800">Quiz Results</h1>
          <span
            className="text-xs font-medium px-2.5 py-1 rounded-full text-blue-400"
            style={{
              background: 'rgba(59,130,246,0.12)',
              border: '1px solid rgba(59,130,246,0.2)',
            }}
          >
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-8">
        <div className="rounded-xl overflow-hidden" style={card}>
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-stone-400">
              <div
                className="rounded-full p-6 mb-4 text-4xl"
                style={{ background: 'rgba(0,0,0,0.04)' }}
              >
                📋
              </div>
              <p className="text-base font-medium text-stone-500">No quiz results yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ background: 'rgba(0,0,0,0.02)' }}>
                    {['#', 'Student Name', 'Quiz Date', 'Top Recommendation'].map((h) => (
                      <th
                        key={h}
                        className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-6 py-3 text-left"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr
                      key={r.id}
                      className="transition-colors"
                      style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'rgba(59,130,246,0.04)')
                      }
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td className="px-6 py-4 text-xs text-stone-400">{i + 1}</td>
                      <td className="px-6 py-4 font-medium text-stone-800 text-sm">
                        {r.studentName}
                      </td>
                      <td className="px-6 py-4 text-stone-500 text-sm">
                        {new Date(r.takenAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        {r.recommendations?.[0]?.courseName ? (
                          <span
                            className="text-blue-600 text-xs font-medium px-2.5 py-1 rounded-md"
                            style={{
                              background: 'rgba(59,130,246,0.06)',
                              border: '1px solid rgba(59,130,246,0.2)',
                            }}
                          >
                            {r.recommendations[0].courseName}
                          </span>
                        ) : (
                          <span className="text-stone-400 text-sm">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
