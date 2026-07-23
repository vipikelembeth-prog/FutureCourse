import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState, useEffect, useRef } from 'react'
import { getNotifications, getUnreadCount, markAllAsRead } from '../api/notifications'
import { useTranslation } from 'react-i18next'

const SECTIONS = {
  Admin: [
    {
      tKey: 'nav.main',
      links: [
        { to: '/admin', tKey: 'nav.overview', end: true, icon: <GridIcon /> },
        { to: '/admin/users', tKey: 'nav.users', icon: <UsersIcon /> },
        { to: '/admin/courses', tKey: 'nav.courses', icon: <BookIcon /> },
        { to: '/admin/results', tKey: 'nav.results', icon: <ChartIcon /> },
        { to: '/admin/monitor', tKey: 'nav.monitor', icon: <ActivityIcon /> },
      ],
    },
    {
      tKey: 'nav.account',
      links: [{ to: '/profile', tKey: 'nav.profile', icon: <UserIcon /> }],
    },
  ],
  Student: [
    {
      tKey: 'nav.main',
      links: [
        { to: '/student', tKey: 'nav.dashboard', end: true, icon: <GridIcon /> },
        { to: '/student/quiz', tKey: 'nav.takeQuiz', icon: <PencilIcon /> },
        { to: '/student/results', tKey: 'nav.myResults', icon: <ChartIcon /> },
        { to: '/student/browse', tKey: 'nav.browseCourses', icon: <BookIcon /> },
      ],
    },
    {
      tKey: 'nav.tools',
      links: [
        { to: '/student/roadmap', tKey: 'nav.roadmap', icon: <MapIcon /> },
        { to: '/student/resume', tKey: 'nav.resume', icon: <DocIcon /> },
        { to: '/student/colleges', tKey: 'nav.colleges', icon: <BuildingIcon /> },
      ],
    },
    {
      tKey: 'nav.account',
      links: [{ to: '/profile', tKey: 'nav.profile', icon: <UserIcon /> }],
    },
  ],
  Counselor: [
    {
      tKey: 'nav.main',
      links: [
        { to: '/counselor', tKey: 'nav.dashboard', end: true, icon: <GridIcon /> },
        { to: '/counselor/students', tKey: 'nav.myStudents', icon: <UsersIcon /> },
      ],
    },
    {
      tKey: 'nav.account',
      links: [{ to: '/profile', tKey: 'nav.profile', icon: <UserIcon /> }],
    },
  ],
}

export default function Sidebar({ isOpen, onClose }) {
  const { user, logoutUser } = useAuth()
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const sections = SECTIONS[user?.role] || []
  const initial = user?.fullName?.charAt(0)?.toUpperCase() ?? '?'

  const [unreadCount, setUnreadCount] = useState(0)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const notifRef = useRef(null)

  useEffect(() => {
    fetchUnreadCount()
    const interval = setInterval(fetchUnreadCount, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    setNotifOpen(false)
    onClose?.()
  }, [location.pathname])

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const fetchUnreadCount = async () => {
    try {
      const res = await getUnreadCount()
      setUnreadCount(res.data.count)
    } catch {}
  }

  const openNotifications = async () => {
    if (notifOpen) {
      setNotifOpen(false)
      return
    }
    try {
      const res = await getNotifications()
      setNotifications(res.data)
      setNotifOpen(true)
      if (unreadCount > 0) {
        await markAllAsRead()
        setUnreadCount(0)
      }
    } catch {}
  }

  const handleLogout = () => {
    logoutUser()
    navigate('/login')
  }

  const timeAgo = (dt) => {
    const diff = (Date.now() - new Date(dt).getTime()) / 1000
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
  }

  const langs = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'हि' },
    { code: 'ml', label: 'മ' },
  ]

  return (
    <div
      className={`fixed left-0 top-0 h-screen flex flex-col z-50 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      style={{
        width: 220,
        background: 'linear-gradient(160deg, #004182 0%, #0a66c2 100%)',
        borderRight: '1px solid rgba(255,255,255,0.12)',
      }}
    >
      {/* Logo + close button (mobile) */}
      <div
        className="px-5 py-5 flex-shrink-0 flex items-center justify-between"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.15)' }}
      >
        <span className="font-bold text-lg tracking-tight text-white">Edu-Carrier</span>
        <button
          onClick={onClose}
          className="md:hidden text-white/70 hover:text-white transition-colors p-1"
        >
          <svg
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => (
          <div key={section.tKey}>
            <p
              className="text-[10px] font-semibold tracking-widest px-3 mb-2"
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              {t(section.tKey)}
            </p>
            <div className="flex flex-col gap-0.5">
              {section.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className="no-underline"
                  style={({ isActive }) =>
                    isActive
                      ? {
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 12px',
                          borderRadius: 8,
                          background: 'rgba(255,255,255,0.18)',
                          borderLeft: '3px solid #ffffff',
                          color: '#fff',
                          fontSize: 13,
                          fontWeight: 600,
                        }
                      : {
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 12px',
                          borderRadius: 8,
                          color: 'rgba(255,255,255,0.80)',
                          fontSize: 13,
                          fontWeight: 500,
                        }
                  }
                  onMouseEnter={(e) => {
                    if (!e.currentTarget.style.background.includes('rgba(255,255,255,0.18)'))
                      e.currentTarget.style.background = 'rgba(255,255,255,0.10)'
                  }}
                  onMouseLeave={(e) => {
                    if (!e.currentTarget.style.background.includes('rgba(255,255,255,0.18)'))
                      e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <span className="flex-shrink-0 opacity-80">{link.icon}</span>
                  {t(link.tKey)}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Language Switcher */}
      <div className="px-3 pb-2 flex items-center gap-1">
        {langs.map((lang) => (
          <button
            key={lang.code}
            onClick={() => i18n.changeLanguage(lang.code)}
            className="flex-1 py-1 rounded-md text-[11px] font-semibold transition-colors"
            style={
              i18n.language === lang.code
                ? {
                    background: '#ffffff',
                    color: '#0a66c2',
                    border: '1px solid rgba(255,255,255,0.9)',
                  }
                : {
                    background: 'rgba(255,255,255,0.2)',
                    color: '#ffffff',
                    border: '1px solid rgba(255,255,255,0.15)',
                  }
            }
          >
            {lang.label}
          </button>
        ))}
      </div>

      {/* Notifications bell */}
      <div ref={notifRef} className="px-3 pb-2 relative">
        <button
          onClick={openNotifications}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-white relative"
          style={{ background: notifOpen ? 'rgba(255,255,255,0.18)' : 'transparent' }}
          onMouseEnter={(e) => {
            if (!notifOpen) e.currentTarget.style.background = 'rgba(255,255,255,0.10)'
          }}
          onMouseLeave={(e) => {
            if (!notifOpen) e.currentTarget.style.background = 'transparent'
          }}
        >
          <span className="relative">
            <BellIcon />
            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </span>
          {t('nav.notifications')}
        </button>

        {notifOpen && (
          <div
            className="absolute bottom-full left-3 right-3 mb-1 rounded-xl overflow-hidden z-50"
            style={{
              background: '#ffffff',
              border: '1px solid rgba(0,0,0,0.1)',
              boxShadow: '0 -8px 32px rgba(0,0,0,0.15)',
            }}
          >
            <div
              className="px-3 py-2.5 text-xs font-semibold text-stone-800"
              style={{ borderBottom: '1px solid rgba(0,0,0,0.07)' }}
            >
              {t('nav.notifications')}
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 280 }}>
              {notifications.length === 0 ? (
                <p className="text-xs text-stone-400 text-center py-6">
                  {t('nav.noNotifications')}
                </p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className="px-3 py-2.5 text-xs transition-colors"
                    style={{
                      borderBottom: '1px solid rgba(0,0,0,0.05)',
                      background: n.isRead ? 'transparent' : 'rgba(10,102,194,0.06)',
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex-shrink-0 text-base">
                        {n.type === 'success' ? '✅' : n.type === 'warning' ? '⚠️' : 'ℹ️'}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-800 leading-tight truncate">
                          {n.title}
                        </p>
                        <p className="text-stone-500 leading-snug mt-0.5">{n.message}</p>
                        <p className="text-stone-400 mt-1">{timeAgo(n.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* User + Logout */}
      <div
        className="flex-shrink-0 px-3 pb-4 pt-3 space-y-2"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div
          className="flex items-center gap-3 px-3 py-2 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.12)' }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
          >
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate leading-tight">
              {user?.fullName}
            </p>
            <p className="text-[10px] text-white/60 leading-tight">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-white/70 hover:text-white"
          style={{ background: 'transparent' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239,68,68,0.15)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <LogoutIcon />
          {t('nav.signOut')}
        </button>
      </div>
    </div>
  )
}

/* ── Icons ──────────────────────────────── */
function GridIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}
function UsersIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"
      />
      <circle cx="9" cy="7" r="4" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
      />
    </svg>
  )
}
function BookIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  )
}
function ChartIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  )
}
function ActivityIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  )
}
function PencilIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
  )
}
function MapIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
      />
    </svg>
  )
}
function DocIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  )
}
function BuildingIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"
      />
    </svg>
  )
}
function LogoutIcon() {
  return (
    <svg
      width="14"
      height="14"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
      />
    </svg>
  )
}
function BellIcon() {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
  )
}
function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )
}
