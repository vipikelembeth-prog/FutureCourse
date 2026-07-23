import { useEffect, useRef, useState } from 'react'
import { getResumeData } from '../../api/resume'
import { useAuth } from '../../context/AuthContext'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import toast from 'react-hot-toast'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const inputCls =
  'w-full px-3 py-2 rounded-lg text-sm text-stone-800 placeholder-stone-400 outline-none focus:ring-2 focus:ring-blue-500/50 transition-colors'
const inputStyle = { background: '#fafaf9', border: '1px solid rgba(0,0,0,0.12)' }

export default function ResumeBuilder() {
  const { user } = useAuth()
  const resumeRef = useRef(null)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [linkedin, setLinkedin] = useState('')

  useEffect(() => {
    getResumeData()
      .then((r) => setData(r.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load resume data.'))
      .finally(() => setLoading(false))
  }, [])

  const handleDownload = async () => {
    if (!resumeRef.current) return
    setDownloading(true)
    try {
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: resumeRef.current.scrollWidth,
        windowHeight: resumeRef.current.scrollHeight,
      })
      const imgData = canvas.toDataURL('image/jpeg', 0.95)
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' })
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const imgHeight = (canvas.height * pageWidth) / canvas.width
      if (imgHeight <= pageHeight) {
        pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, imgHeight)
      } else {
        let yOffset = 0,
          remaining = imgHeight
        while (remaining > 0) {
          pdf.addImage(imgData, 'JPEG', 0, -yOffset, pageWidth, imgHeight)
          remaining -= pageHeight
          yOffset += pageHeight
          if (remaining > 0) pdf.addPage()
        }
      }
      pdf.save(`resume-${data.fullName.replace(/\s+/g, '-').toLowerCase()}.pdf`)
      toast.success('Resume downloaded!')
    } catch {
      toast.error('Download failed. Try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-5xl mx-auto">
          <h1 className="text-xl font-semibold text-stone-800">Resume Builder</h1>
          <p className="text-sm text-stone-400 mt-0.5">Auto-generated from your quiz results</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-10">
        {loading && (
          <div className="rounded-2xl p-16 text-center" style={card}>
            <div className="text-5xl mb-4">📄</div>
            <p className="text-stone-500 font-medium mb-4">Building your resume...</p>
            <div className="flex justify-center gap-1">
              {[0, 150, 300].map((d) => (
                <span
                  key={d}
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{ background: '#3b82f6', animationDelay: `${d}ms` }}
                />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl p-16 text-center" style={card}>
            <div className="text-5xl mb-4">📝</div>
            <p className="text-stone-500">{error}</p>
          </div>
        )}

        {data && (
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
            {/* Left — Personal info + download */}
            <div className="rounded-xl p-5 h-fit" style={card}>
              <h3 className="text-sm font-semibold text-stone-800 mb-4">Personal Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-stone-400 font-medium">Full Name</label>
                  <div
                    className="mt-1 px-3 py-2 rounded-lg text-sm text-stone-700"
                    style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}
                  >
                    {data.fullName}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-stone-400 font-medium">Email</label>
                  <div
                    className="mt-1 px-3 py-2 rounded-lg text-sm text-stone-700"
                    style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}
                  >
                    {data.email}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-stone-400 font-medium">Phone (optional)</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className={inputCls}
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </div>
                <div>
                  <label className="text-xs text-stone-400 font-medium">City (optional)</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bangalore"
                    className={inputCls}
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </div>
                <div>
                  <label className="text-xs text-stone-400 font-medium">LinkedIn (optional)</label>
                  <input
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="linkedin.com/in/yourname"
                    className={inputCls}
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </div>
              </div>
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="mt-5 w-full text-white font-medium rounded-xl py-2.5 text-sm transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #004182, #0a66c2)' }}
              >
                {downloading ? 'Generating PDF...' : '⬇ Download PDF'}
              </button>
            </div>

            {/* Right — Resume preview (white bg for html2canvas) */}
            <div className="rounded-xl overflow-hidden shadow-2xl">
              <div
                ref={resumeRef}
                style={{
                  fontFamily: 'Arial, sans-serif',
                  minHeight: '297mm',
                  padding: '32px',
                  backgroundColor: '#ffffff',
                  color: '#111827',
                }}
              >
                <div
                  style={{
                    borderBottom: '4px solid #1d4ed8',
                    paddingBottom: '16px',
                    marginBottom: '20px',
                  }}
                >
                  <h1 style={{ fontSize: '26px', fontWeight: 'bold', color: '#1e3a8a', margin: 0 }}>
                    {data.fullName}
                  </h1>
                  <p
                    style={{
                      fontSize: '14px',
                      color: '#2563eb',
                      margin: '4px 0 8px',
                      fontWeight: '600',
                    }}
                  >
                    {data.topCareer} Aspirant
                  </p>
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      display: 'flex',
                      gap: '16px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span>✉ {data.email}</span>
                    {phone && <span>📞 {phone}</span>}
                    {city && <span>📍 {city}</span>}
                    {linkedin && <span>🔗 {linkedin}</span>}
                  </div>
                </div>

                <SectionTitle>Career Objective</SectionTitle>
                <p
                  style={{
                    fontSize: '12px',
                    color: '#374151',
                    lineHeight: '1.6',
                    marginBottom: '20px',
                  }}
                >
                  {data.careerObjective}
                </p>

                <SectionTitle>Interest Profile</SectionTitle>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8px',
                    marginBottom: '20px',
                  }}
                >
                  {data.interestProfile.map((s, i) => (
                    <div key={i}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '11px',
                          color: '#374151',
                          marginBottom: '3px',
                        }}
                      >
                        <span>{s.category}</span>
                        <span style={{ fontWeight: 'bold' }}>{s.matchPercent}%</span>
                      </div>
                      <div
                        style={{
                          backgroundColor: '#e5e7eb',
                          height: '6px',
                          borderRadius: '3px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            backgroundColor: '#2563eb',
                            height: '100%',
                            width: `${s.matchPercent}%`,
                            borderRadius: '3px',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <SectionTitle>Recommended Career Paths</SectionTitle>
                <div style={{ marginBottom: '20px' }}>
                  {data.recommendedCareers.map((r, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 0',
                        borderBottom: '1px solid #f3f4f6',
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#1f2937' }}>
                          {r.courseName}
                        </span>
                        {r.salaryRange && (
                          <span style={{ fontSize: '11px', color: '#6b7280', marginLeft: '8px' }}>
                            {r.salaryRange}
                          </span>
                        )}
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          backgroundColor: '#dbeafe',
                          color: '#1d4ed8',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontWeight: '600',
                        }}
                      >
                        {r.matchPercent}% match
                      </span>
                    </div>
                  ))}
                </div>

                <SectionTitle>Target Entrance Exams</SectionTitle>
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}
                >
                  {data.targetExams.map((e, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: '11px',
                        border: '1px solid #2563eb',
                        color: '#2563eb',
                        padding: '3px 10px',
                        borderRadius: '9999px',
                      }}
                    >
                      {e}
                    </span>
                  ))}
                </div>

                <SectionTitle>Skills to Develop</SectionTitle>
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}
                >
                  {data.skillsToLearn.map((s, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: '11px',
                        backgroundColor: '#f3f4f6',
                        color: '#374151',
                        padding: '3px 10px',
                        borderRadius: '9999px',
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: '40px',
                    borderTop: '1px solid #e5e7eb',
                    paddingTop: '8px',
                    textAlign: 'center',
                  }}
                >
                  <p style={{ fontSize: '10px', color: '#9ca3af' }}>
                    Generated by Edu-Carrier • Career Guidance Platform
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return (
    <h2
      style={{
        fontSize: '13px',
        fontWeight: 'bold',
        color: '#1e3a8a',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '4px',
        marginBottom: '8px',
      }}
    >
      {children}
    </h2>
  )
}
