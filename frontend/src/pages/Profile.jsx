import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProfile, updateProfile, changePassword } from '../api/auth'
import toast from 'react-hot-toast'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const inputCls =
  'w-full rounded-lg px-3 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'
const inputStyle = { background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)', color: '#1c1917' }

const ROLE_COLORS = {
  Admin: { bg: 'rgba(239,68,68,0.12)', color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  Student: { bg: 'rgba(59,130,246,0.12)', color: '#60a5fa', border: 'rgba(59,130,246,0.25)' },
  Counselor: { bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
}

export default function Profile() {
  const { user: authUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [saving, setSaving] = useState(false)
  const [changingPw, setChangingPw] = useState(false)
  const [showPw, setShowPw] = useState(false)

  useEffect(() => {
    getProfile()
      .then((r) => {
        setProfile(r.data)
        setProfileForm({ fullName: r.data.fullName, phone: r.data.phone ?? '' })
      })
      .catch(() => toast.error('Failed to load profile.'))
  }, [])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    if (!profileForm.fullName.trim()) {
      toast.error('Full name is required.')
      return
    }
    setSaving(true)
    try {
      const res = await updateProfile({
        fullName: profileForm.fullName.trim(),
        phone: profileForm.phone || null,
      })
      setProfile(res.data.data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirm) {
      toast.error('New passwords do not match.')
      return
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.')
      return
    }
    setChangingPw(true)
    try {
      await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      toast.success('Password changed successfully!')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.')
    } finally {
      setChangingPw(false)
    }
  }

  const roleClr = ROLE_COLORS[profile?.role] ?? ROLE_COLORS.Student
  const initial = profile?.fullName?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-3xl mx-auto">
          <h1 className="text-xl font-semibold text-stone-800">My Profile</h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Manage your personal information and security
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 pb-10 flex flex-col gap-6">
        {profile && (
          <div className="rounded-xl p-6 flex items-center gap-5" style={card}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
            >
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-stone-800 truncate">{profile.fullName}</h2>
              <p className="text-sm text-stone-400 truncate">{profile.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span
                  className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                  style={{
                    background: roleClr.bg,
                    color: roleClr.color,
                    border: `1px solid ${roleClr.border}`,
                  }}
                >
                  {profile.role}
                </span>
                <span className="text-xs text-stone-400">
                  Joined{' '}
                  {new Date(profile.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl p-6" style={card}>
          <h3 className="text-sm font-semibold text-stone-800 mb-5">Personal Information</h3>
          <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-stone-500">Full Name</label>
                <input
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  required
                  placeholder="Your full name"
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-stone-500">Phone (optional)</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-stone-500">Email</label>
              <div
                className="rounded-lg px-3 py-2.5 text-sm text-stone-400"
                style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}
              >
                {profile?.email ?? '...'}
              </div>
              <p className="text-xs text-stone-400">
                Email cannot be changed. Contact admin if needed.
              </p>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={saving}
                className="text-white font-medium rounded-lg px-5 py-2 text-sm transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-xl p-6" style={card}>
          <h3 className="text-sm font-semibold text-stone-800 mb-1">Change Password</h3>
          <p className="text-xs text-stone-400 mb-5">
            Leave blank if you don&apos;t want to change your password.
          </p>
          <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-stone-500">Current Password</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
                placeholder="Enter current password"
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-stone-500">New Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    required
                    placeholder="Min. 6 characters"
                    className={inputCls + ' pr-14'}
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-stone-500">Confirm New Password</label>
                <input
                  type="password"
                  value={pwForm.confirm}
                  onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                  required
                  placeholder="Re-enter new password"
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={changingPw}
                className="font-medium rounded-lg px-5 py-2 text-sm transition-all disabled:opacity-60 text-red-500"
                style={{
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.2)',
                }}
              >
                {changingPw ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
