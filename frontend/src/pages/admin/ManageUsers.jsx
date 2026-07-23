import { useEffect, useState } from 'react'
import Fuse from 'fuse.js'
import { getAllUsers, approveUser, rejectUser, getCounselors } from '../../api/users'
import { assignStudentToCounselor } from '../../api/counselor'
import toast from 'react-hot-toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'

const fuseOptions = { keys: ['fullName', 'email', 'role', 'status'], threshold: 0.3 }
const FILTERS = ['All', 'Pending', 'Active', 'Rejected']

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}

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
  if (status === 'Rejected')
    return {
      background: 'rgba(239,68,68,0.15)',
      border: '1px solid rgba(239,68,68,0.25)',
      color: '#f87171',
    }
  return {
    background: 'rgba(100,116,139,0.15)',
    border: '1px solid rgba(100,116,139,0.25)',
    color: '#94a3b8',
  }
}

export default function ManageUsers() {
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [assignModal, setAssignModal] = useState(null)
  const [counselors, setCounselors] = useState([])
  const [selectedCounselor, setSelectedCounselor] = useState('')
  const [assigning, setAssigning] = useState(false)

  const load = () => getAllUsers().then((r) => setUsers(r.data))
  useEffect(() => {
    load()
  }, [])

  const handleApprove = async (id) => {
    await approveUser(id)
    toast.success('User approved!')
    load()
  }
  const handleReject = async (id) => {
    await rejectUser(id)
    toast.success('User rejected.')
    load()
  }

  const openAssignModal = async (student) => {
    setAssignModal({ studentId: student.id, studentName: student.fullName })
    setSelectedCounselor('')
    const res = await getCounselors()
    setCounselors(res.data)
  }

  const closeAssignModal = () => {
    setAssignModal(null)
    setSelectedCounselor('')
    setCounselors([])
  }

  const handleAssign = async () => {
    if (!selectedCounselor) return toast.error('Please select a counselor.')
    setAssigning(true)
    try {
      await assignStudentToCounselor(selectedCounselor, assignModal.studentId)
      toast.success(`${assignModal.studentName} assigned successfully!`)
      closeAssignModal()
    } catch {
      toast.error('Assignment failed. Student may already be assigned to this counselor.')
    } finally {
      setAssigning(false)
    }
  }

  const statusFiltered = filter === 'All' ? users : users.filter((u) => u.status === filter)
  const filtered = query.trim()
    ? new Fuse(statusFiltered, fuseOptions).search(query.trim()).map((r) => r.item)
    : statusFiltered

  const inputCls =
    'rounded-lg px-3 py-2 text-sm text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50 transition-colors'

  return (
    <>
      <div className="min-h-screen" style={{ background: '#eef3f8' }}>
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div
            className="rounded-xl px-6 py-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            style={card}
          >
            <h1 className="text-xl font-semibold text-stone-800">Manage Users</h1>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search users..."
                className={inputCls + ' w-64'}
                style={{
                  background: '#fafaf9',
                  border: '1px solid rgba(0,0,0,0.12)',
                  color: '#1c1917',
                }}
              />
              <div className="flex gap-2 flex-wrap">
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className="rounded-full px-4 py-1.5 text-sm font-medium transition-all"
                    style={
                      filter === f
                        ? {
                            background: 'linear-gradient(135deg, #004182, #0a66c2)',
                            color: 'white',
                          }
                        : {
                            background: '#ffffff',
                            color: '#78716c',
                            border: '1px solid rgba(0,0,0,0.12)',
                          }
                    }
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-xl overflow-hidden" style={card}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ background: 'rgba(0,0,0,0.02)' }}>
                    {['Name', 'Email', 'Role', 'Status', 'Registered', 'Actions'].map((h) => (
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
                  {filtered.map((u) => (
                    <tr
                      key={u.id}
                      className="transition-colors"
                      style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'rgba(59,130,246,0.04)')
                      }
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-stone-800">{u.fullName}</td>
                      <td className="px-6 py-4 text-sm text-stone-500">{u.email}</td>
                      <td className="px-6 py-4 text-sm text-stone-700">{u.role}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                          style={statusBadge(u.status)}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-stone-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex gap-2 flex-wrap items-center">
                          {u.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(u.id)}
                                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-all text-emerald-400"
                                style={{
                                  background: 'rgba(16,185,129,0.15)',
                                  border: '1px solid rgba(16,185,129,0.25)',
                                }}
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(u.id)}
                                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-all text-red-400"
                                style={{
                                  background: 'rgba(239,68,68,0.15)',
                                  border: '1px solid rgba(239,68,68,0.25)',
                                }}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {u.role === 'Student' && u.status === 'Active' && (
                            <button
                              onClick={() => openAssignModal(u)}
                              className="rounded-lg px-3 py-1.5 text-xs font-medium transition-all text-blue-400"
                              style={{
                                background: 'rgba(59,130,246,0.12)',
                                border: '1px solid rgba(59,130,246,0.2)',
                              }}
                            >
                              Assign Counselor
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-sm text-stone-400">No users found.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Dialog open={!!assignModal} onOpenChange={closeAssignModal}>
        <DialogContent
          style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)' }}
          className="rounded-2xl"
        >
          <DialogHeader>
            <DialogTitle className="text-stone-800">Assign Counselor</DialogTitle>
            <DialogDescription className="text-stone-500">
              Select a counselor for{' '}
              <span className="font-medium text-stone-700">{assignModal?.studentName}</span>.
            </DialogDescription>
          </DialogHeader>
          {counselors.length === 0 ? (
            <p className="text-sm text-stone-400 py-2">No active counselors available.</p>
          ) : (
            <div className="py-2">
              <label className="text-sm font-medium text-stone-700 block mb-1.5">Counselor</label>
              <select
                value={selectedCounselor}
                onChange={(e) => setSelectedCounselor(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-blue-500/50"
                style={{
                  background: '#fafaf9',
                  border: '1px solid rgba(0,0,0,0.12)',
                  color: '#1c1917',
                }}
              >
                <option value="">-- Select a counselor --</option>
                {counselors.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.email})
                  </option>
                ))}
              </select>
            </div>
          )}
          <DialogFooter className="gap-2">
            <button
              onClick={closeAssignModal}
              className="rounded-lg px-4 py-2 text-sm font-medium text-stone-500 transition-colors"
              style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)' }}
            >
              Cancel
            </button>
            <button
              onClick={handleAssign}
              disabled={assigning || counselors.length === 0}
              className="text-white rounded-lg px-4 py-2 text-sm font-medium transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
            >
              {assigning ? 'Assigning...' : 'Assign'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
