import { useEffect, useState, useCallback } from 'react'
import { getMetricsSummary, getMetricsEndpoints, getMetricsRecent } from '../../api/metrics'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { useTranslation } from 'react-i18next'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.07)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
}
const tooltipStyle = {
  background: '#ffffff',
  border: '1px solid rgba(0,0,0,0.12)',
  borderRadius: 8,
  fontSize: 12,
  color: '#1c1917',
}
const REFRESH_MS = 5000

export default function ApiMonitor() {
  const { t } = useTranslation()
  const [windowMinutes, setWindowMinutes] = useState(60)
  const [summary, setSummary] = useState(null)
  const [endpoints, setEndpoints] = useState([])
  const [points, setPoints] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const [s, e, p] = await Promise.all([
      getMetricsSummary(windowMinutes),
      getMetricsEndpoints(windowMinutes),
      getMetricsRecent(200),
    ])
    setSummary(s.data)
    setEndpoints(e.data)
    setPoints(
      p.data.map((pt) => ({ ...pt, timeLabel: new Date(pt.timestampUtc).toLocaleTimeString() }))
    )
    setLoading(false)
  }, [windowMinutes])

  useEffect(() => {
    load()
    const interval = setInterval(load, REFRESH_MS)
    return () => clearInterval(interval)
  }, [load])

  const windowOptions = [
    { value: 15, label: t('admin.monitor.window15m') },
    { value: 60, label: t('admin.monitor.window1h') },
    { value: 1440, label: t('admin.monitor.window24h') },
  ]

  const feed = [...points].reverse().slice(0, 30)

  const statConfig = summary
    ? [
        {
          label: t('admin.monitor.totalRequests'),
          value: summary.totalRequests,
          icon: '📊',
          iconBg: 'rgba(59,130,246,0.15)',
        },
        {
          label: t('admin.monitor.avgResponse'),
          value: `${summary.avgResponseMs} ms`,
          icon: '⚡',
          iconBg: 'rgba(10,102,194,0.15)',
        },
        {
          label: t('admin.monitor.p95Response'),
          value: `${summary.p95ResponseMs} ms`,
          icon: '📈',
          iconBg: 'rgba(245,158,11,0.15)',
        },
        {
          label: t('admin.monitor.errorRate'),
          value: `${summary.errorRatePercent}%`,
          icon: '🚨',
          iconBg: 'rgba(239,68,68,0.15)',
        },
        {
          label: t('admin.monitor.requestsPerMin'),
          value: summary.requestsPerMinute,
          icon: '🔄',
          iconBg: 'rgba(16,185,129,0.15)',
        },
      ]
    : []

  if (loading)
    return (
      <div className="min-h-screen" style={{ background: '#eef3f8' }}>
        <div className="flex items-center justify-center h-[calc(100vh-56px)]">
          <p className="text-stone-400 text-sm">{t('admin.monitor.loading')}</p>
        </div>
      </div>
    )

  return (
    <div className="min-h-screen" style={{ background: '#eef3f8' }}>
      <div
        className="px-6 py-4 mb-6"
        style={{ background: '#ffffff', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-stone-800">{t('admin.monitor.title')}</h1>
            <p className="text-xs text-stone-400 mt-0.5">{t('admin.monitor.subtitle')}</p>
          </div>
          <div className="flex gap-1 rounded-lg p-1" style={{ background: 'rgba(0,0,0,0.04)' }}>
            {windowOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setWindowMinutes(opt.value)}
                className="text-xs font-medium px-3 py-1.5 rounded-md transition-all"
                style={
                  windowMinutes === opt.value
                    ? {
                        background: '#ffffff',
                        color: '#0a66c2',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      }
                    : { color: '#78716c' }
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          {statConfig.map((s) => (
            <div key={s.label} className="rounded-xl p-5 flex items-center gap-3" style={card}>
              <div
                className="rounded-lg p-2 text-xl leading-none flex-shrink-0"
                style={{ background: s.iconBg }}
              >
                {s.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-stone-800">{s.value}</p>
                <p className="text-xs text-stone-500 mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl p-5 mb-6" style={card}>
          <h2 className="text-sm font-semibold text-stone-800 mb-4">
            {t('admin.monitor.responseTimeTrend')}
          </h2>
          {points.length === 0 ? (
            <p className="text-sm text-stone-400 text-center py-10">{t('admin.monitor.noData')}</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={points}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis
                  dataKey="timeLabel"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={40}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="durationMs"
                  stroke="#0a66c2"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl overflow-hidden mb-6" style={card}>
          <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
            <h2 className="text-sm font-semibold text-stone-800">{t('admin.monitor.liveFeed')}</h2>
          </div>
          <div className="overflow-x-auto" style={{ maxHeight: 360, overflowY: 'auto' }}>
            <table className="w-full">
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.02)' }}>
                  {[
                    t('admin.monitor.time'),
                    t('admin.monitor.method'),
                    t('admin.monitor.endpoint'),
                    t('admin.monitor.status'),
                    t('admin.monitor.durationMs'),
                  ].map((h) => (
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
                {feed.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-sm text-stone-400 text-center">
                      {t('admin.monitor.noData')}
                    </td>
                  </tr>
                ) : (
                  feed.map((r, i) => (
                    <tr
                      key={`${r.timestampUtc}-${i}`}
                      style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
                    >
                      <td className="px-6 py-2.5 text-xs text-stone-400 whitespace-nowrap">
                        {r.timeLabel}
                      </td>
                      <td className="px-6 py-2.5 text-sm">
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded-full text-blue-600"
                          style={{
                            background: 'rgba(59,130,246,0.08)',
                            border: '1px solid rgba(59,130,246,0.2)',
                          }}
                        >
                          {r.method}
                        </span>
                      </td>
                      <td className="px-6 py-2.5 text-sm text-stone-700 font-mono">{r.endpoint}</td>
                      <td
                        className="px-6 py-2.5 text-sm font-semibold"
                        style={{
                          color:
                            r.statusCode >= 500
                              ? '#dc2626'
                              : r.statusCode >= 400
                                ? '#d97706'
                                : '#16a34a',
                        }}
                      >
                        {r.statusCode}
                      </td>
                      <td
                        className="px-6 py-2.5 text-sm"
                        style={{ color: r.durationMs > 1000 ? '#dc2626' : '#44403c' }}
                      >
                        {Math.round(r.durationMs)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden" style={card}>
          <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
            <h2 className="text-sm font-semibold text-stone-800">
              {t('admin.monitor.endpointBreakdown')}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.02)' }}>
                  {[
                    t('admin.monitor.endpoint'),
                    t('admin.monitor.method'),
                    t('admin.monitor.count'),
                    t('admin.monitor.avgMs'),
                    t('admin.monitor.p95Ms'),
                    t('admin.monitor.maxMs'),
                    t('admin.monitor.errors'),
                  ].map((h) => (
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
                {endpoints.map((e, i) => (
                  <tr
                    key={`${e.method}-${e.endpoint}-${i}`}
                    style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
                  >
                    <td className="px-6 py-3 text-sm text-stone-700 font-mono">{e.endpoint}</td>
                    <td className="px-6 py-3 text-sm">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full text-blue-600"
                        style={{
                          background: 'rgba(59,130,246,0.08)',
                          border: '1px solid rgba(59,130,246,0.2)',
                        }}
                      >
                        {e.method}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-stone-700">{e.count}</td>
                    <td
                      className="px-6 py-3 text-sm"
                      style={{ color: e.avgMs > 1000 ? '#dc2626' : '#44403c' }}
                    >
                      {e.avgMs}
                    </td>
                    <td className="px-6 py-3 text-sm text-stone-700">{e.p95Ms}</td>
                    <td className="px-6 py-3 text-sm text-stone-700">{e.maxMs}</td>
                    <td
                      className="px-6 py-3 text-sm"
                      style={{ color: e.errorCount > 0 ? '#dc2626' : '#78716c' }}
                    >
                      {e.errorCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
