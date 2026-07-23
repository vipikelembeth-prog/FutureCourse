import { useState, useRef, useEffect } from 'react'
import { sendChatMessage } from '../api/chat'
import { useAuth } from '../context/AuthContext'

const BOT_AVATAR = '🎓'
const INITIAL_MSG = (name) =>
  `Hi ${name?.split(' ')[0] || 'there'}! 👋 I'm Edu, your career advisor. Ask me anything about courses, careers, or entrance exams!`
const SUGGESTIONS = [
  'What career suits me based on my quiz?',
  'Which engineering branch has highest salary?',
  'How to prepare for JEE?',
  'Best courses for Commerce students?',
]

export default function CareerAdvisorBot() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: INITIAL_MSG(user?.fullName) },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      inputRef.current?.focus()
    }
  }, [messages, open])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    const history = messages.map((m) => ({ role: m.role, content: m.content }))
    setMessages((prev) => [...prev, { role: 'user', content: msg }])
    setInput('')
    setLoading(true)
    setShowSuggestions(false)
    try {
      const res = await sendChatMessage(msg, history)
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I had trouble connecting. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (user?.role !== 'Student') return null

  return (
    <>
      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 flex flex-col rounded-2xl overflow-hidden"
          style={{
            width: 360,
            height: 500,
            background: '#ffffff',
            border: '1px solid rgba(0,0,0,0.12)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.15)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center gap-3 px-4 py-3"
            style={{
              background: 'linear-gradient(135deg, #004182, #0a66c2)',
              borderBottom: '1px solid rgba(10,102,194,0.3)',
            }}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-lg"
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.4)',
              }}
            >
              {BOT_AVATAR}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm text-white">Edu — Career Advisor</div>
              <div className="text-xs text-blue-300 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block" />
                Online
              </div>
            </div>
            <button
              onClick={() => {
                setMessages([{ role: 'assistant', content: INITIAL_MSG(user?.fullName) }])
                setShowSuggestions(true)
              }}
              title="Clear chat"
              className="text-white/70 hover:text-white transition-colors text-xs font-medium px-2 py-1 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.15)' }}
            >
              Clear
            </button>
            <button
              onClick={() => setOpen(false)}
              className="text-white/70 hover:text-white transition-colors text-lg leading-none"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
            style={{ background: '#f3f4f6' }}
          >
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {m.role === 'assistant' && (
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5"
                    style={{
                      background: 'rgba(10,102,194,0.1)',
                      border: '1px solid rgba(10,102,194,0.2)',
                    }}
                  >
                    {BOT_AVATAR}
                  </div>
                )}
                <div
                  className="max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed"
                  style={
                    m.role === 'user'
                      ? {
                          background: 'linear-gradient(135deg, #004182, #0a66c2)',
                          color: '#fff',
                          borderTopRightRadius: 4,
                        }
                      : {
                          background: '#f3f4f6',
                          color: '#1c1917',
                          border: '1px solid rgba(0,0,0,0.07)',
                          borderTopLeftRadius: 4,
                        }
                  }
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                  style={{
                    background: 'rgba(10,102,194,0.1)',
                    border: '1px solid rgba(10,102,194,0.2)',
                  }}
                >
                  {BOT_AVATAR}
                </div>
                <div
                  className="px-3 py-2 rounded-2xl"
                  style={{ background: '#f3f4f6', border: '1px solid rgba(0,0,0,0.07)' }}
                >
                  <div className="flex gap-1 items-center h-4">
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="w-1.5 h-1.5 rounded-full animate-bounce"
                        style={{ background: '#a8a29e', animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {showSuggestions && messages.length === 1 && (
              <div className="pt-1">
                <p className="text-xs text-stone-400 mb-2">Try asking:</p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(s)}
                      className="text-xs rounded-full px-3 py-1 transition-all text-blue-600"
                      style={{
                        background: 'rgba(10,102,194,0.08)',
                        border: '1px solid rgba(10,102,194,0.2)',
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'rgba(10,102,194,0.15)')
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = 'rgba(10,102,194,0.08)')
                      }
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div
            className="flex gap-2 items-end px-3 py-2"
            style={{ background: '#ffffff', borderTop: '1px solid rgba(0,0,0,0.07)' }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about careers, courses..."
              className="flex-1 resize-none text-sm rounded-xl px-3 py-2 text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50 max-h-24"
              style={{
                background: '#fafaf9',
                border: '1px solid rgba(0,0,0,0.12)',
                lineHeight: '1.4',
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-40 flex-shrink-0 text-white"
              style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
            >
              <svg className="w-4 h-4 rotate-90" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all z-50 hover:scale-105 text-white"
        style={{
          background: open ? 'rgba(10,102,194,0.2)' : 'linear-gradient(135deg, #004182, #0a66c2)',
          border: '1px solid rgba(10,102,194,0.4)',
          boxShadow: '0 8px 32px rgba(10,102,194,0.35)',
        }}
        title="Career Advisor"
      >
        {open ? (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <span className="text-2xl">{BOT_AVATAR}</span>
        )}
      </button>
    </>
  )
}
