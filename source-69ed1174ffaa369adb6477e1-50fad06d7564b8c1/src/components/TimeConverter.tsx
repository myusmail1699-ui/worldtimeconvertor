import React, { useState, useEffect, useCallback } from 'react'

// ─── Timezone data ────────────────────────────────────────────────────────────

const POPULAR_ZONES = [
  { label: 'New York', zone: 'America/New_York', flag: 'US', abbr: 'ET' },
  { label: 'Los Angeles', zone: 'America/Los_Angeles', flag: 'US', abbr: 'PT' },
  { label: 'Chicago', zone: 'America/Chicago', flag: 'US', abbr: 'CT' },
  { label: 'Denver', zone: 'America/Denver', flag: 'US', abbr: 'MT' },
  { label: 'London', zone: 'Europe/London', flag: 'GB', abbr: 'GMT' },
  { label: 'Paris', zone: 'Europe/Paris', flag: 'FR', abbr: 'CET' },
  { label: 'Berlin', zone: 'Europe/Berlin', flag: 'DE', abbr: 'CET' },
  { label: 'Dubai', zone: 'Asia/Dubai', flag: 'AE', abbr: 'GST' },
  { label: 'Mumbai', zone: 'Asia/Kolkata', flag: 'IN', abbr: 'IST' },
  { label: 'Singapore', zone: 'Asia/Singapore', flag: 'SG', abbr: 'SGT' },
  { label: 'Tokyo', zone: 'Asia/Tokyo', flag: 'JP', abbr: 'JST' },
  { label: 'Sydney', zone: 'Australia/Sydney', flag: 'AU', abbr: 'AEST' },
  { label: 'São Paulo', zone: 'America/Sao_Paulo', flag: 'BR', abbr: 'BRT' },
  { label: 'Mexico City', zone: 'America/Mexico_City', flag: 'MX', abbr: 'CST' },
  { label: 'Toronto', zone: 'America/Toronto', flag: 'CA', abbr: 'ET' },
  { label: 'Auckland', zone: 'Pacific/Auckland', flag: 'NZ', abbr: 'NZST' },
  { label: 'Moscow', zone: 'Europe/Moscow', flag: 'RU', abbr: 'MSK' },
  { label: 'Istanbul', zone: 'Europe/Istanbul', flag: 'TR', abbr: 'TRT' },
  { label: 'Seoul', zone: 'Asia/Seoul', flag: 'KR', abbr: 'KST' },
  { label: 'Shanghai', zone: 'Asia/Shanghai', flag: 'CN', abbr: 'CST' },
  { label: 'Johannesburg', zone: 'Africa/Johannesburg', flag: 'ZA', abbr: 'SAST' },
  { label: 'Cairo', zone: 'Africa/Cairo', flag: 'EG', abbr: 'EET' },
  { label: 'Amsterdam', zone: 'Europe/Amsterdam', flag: 'NL', abbr: 'CET' },
  { label: 'Zurich', zone: 'Europe/Zurich', flag: 'CH', abbr: 'CET' },
  { label: 'Bangkok', zone: 'Asia/Bangkok', flag: 'TH', abbr: 'ICT' },
  { label: 'Jakarta', zone: 'Asia/Jakarta', flag: 'ID', abbr: 'WIB' },
  { label: 'Karachi', zone: 'Asia/Karachi', flag: 'PK', abbr: 'PKT' },
  { label: 'Lagos', zone: 'Africa/Lagos', flag: 'NG', abbr: 'WAT' },
  { label: 'Nairobi', zone: 'Africa/Nairobi', flag: 'KE', abbr: 'EAT' },
  { label: 'Buenos Aires', zone: 'America/Argentina/Buenos_Aires', flag: 'AR', abbr: 'ART' },
  { label: 'Honolulu', zone: 'Pacific/Honolulu', flag: 'US', abbr: 'HST' },
  { label: 'Anchorage', zone: 'America/Anchorage', flag: 'US', abbr: 'AKT' },
  { label: 'Phoenix', zone: 'America/Phoenix', flag: 'US', abbr: 'MST' },
  { label: 'UTC', zone: 'UTC', flag: '🌐', abbr: 'UTC' },
]

const WORLD_CLOCK_CITIES = [
  { label: 'New York', zone: 'America/New_York', flag: '🇺🇸', abbr: 'ET' },
  { label: 'London', zone: 'Europe/London', flag: '🇬🇧', abbr: 'GMT' },
  { label: 'Dubai', zone: 'Asia/Dubai', flag: '🇦🇪', abbr: 'GST' },
  { label: 'Mumbai', zone: 'Asia/Kolkata', flag: '🇮🇳', abbr: 'IST' },
  { label: 'Singapore', zone: 'Asia/Singapore', flag: '🇸🇬', abbr: 'SGT' },
  { label: 'Tokyo', zone: 'Asia/Tokyo', flag: '🇯🇵', abbr: 'JST' },
  { label: 'Sydney', zone: 'Australia/Sydney', flag: '🇦🇺', abbr: 'AEST' },
  { label: 'Los Angeles', zone: 'America/Los_Angeles', flag: '🇺🇸', abbr: 'PT' },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatTime(date: Date, zone: string, use12h: boolean): string {
  return date.toLocaleTimeString('en-US', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: use12h,
  })
}

function formatDate(date: Date, zone: string): string {
  return date.toLocaleDateString('en-US', {
    timeZone: zone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function getOffset(zone: string): string {
  try {
    const now = new Date()
    const utcStr = now.toLocaleString('en-US', { timeZone: 'UTC' })
    const tzStr = now.toLocaleString('en-US', { timeZone: zone })
    const diff = (new Date(tzStr).getTime() - new Date(utcStr).getTime()) / (1000 * 60 * 60)
    const sign = diff >= 0 ? '+' : '-'
    const abs = Math.abs(diff)
    const h = Math.floor(abs)
    const m = Math.round((abs - h) * 60)
    return `UTC${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  } catch {
    return 'UTC+00:00'
  }
}

function convertTime(inputDateTime: string, fromZone: string, toZone: string): string {
  try {
    const [datePart, timePart] = inputDateTime.split('T')
    if (!datePart || !timePart) return '—'
    const [year, month, day] = datePart.split('-').map(Number)
    const [hour, minute] = timePart.split(':').map(Number)
    // Create date string in the source timezone
    const sourceDate = new Date(`${datePart}T${timePart}:00`)
    if (isNaN(sourceDate.getTime())) return '—'
    // Get the offset difference
    const srcOffset = getOffsetMinutes(fromZone, sourceDate)
    const dstOffset = getOffsetMinutes(toZone, sourceDate)
    const diff = dstOffset - srcOffset
    const resultDate = new Date(sourceDate.getTime() + diff * 60 * 1000)
    return resultDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }) + ' · ' + resultDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return '—'
  }
}

function getOffsetMinutes(zone: string, date: Date): number {
  try {
    const utcStr = date.toLocaleString('en-US', { timeZone: 'UTC' })
    const tzStr = date.toLocaleString('en-US', { timeZone: zone })
    return (new Date(tzStr).getTime() - new Date(utcStr).getTime()) / (1000 * 60)
  } catch {
    return 0
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface WorldClockCardProps {
  city: typeof WORLD_CLOCK_CITIES[0]
  use12h: boolean
  now: Date
  delay: number
}

function WorldClockCard({ city, use12h, now, delay }: WorldClockCardProps) {
  const time = now.toLocaleTimeString('en-US', {
    timeZone: city.zone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: use12h,
  })
  const [timePart, period] = use12h
    ? [time.slice(0, -3), time.slice(-2)]
    : [time, '']

  const dateStr = now.toLocaleDateString('en-US', {
    timeZone: city.zone,
    month: 'short',
    day: 'numeric',
  })
  const dayStr = now.toLocaleDateString('en-US', {
    timeZone: city.zone,
    weekday: 'short',
  })
  const offset = getOffset(city.zone)

  return (
    <div
      className="glass-card world-clock-item p-5"
      style={{
        animation: `fadeInUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms both`,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span style={{ fontSize: 22 }}>{city.flag}</span>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 17,
              fontWeight: 500,
              color: 'var(--slate)',
              marginTop: 4,
            }}
          >
            {city.label}
          </div>
        </div>
        <div className="tag-badge">{city.abbr}</div>
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 34,
          fontWeight: 300,
          color: 'var(--charcoal)',
          letterSpacing: '0.02em',
          lineHeight: 1,
          display: 'flex',
          alignItems: 'baseline',
          gap: 4,
        }}
      >
        {timePart}
        {period && (
          <span style={{ fontSize: 14, color: 'var(--gold)', fontWeight: 500, fontFamily: 'var(--font-body)' }}>
            {period}
          </span>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--slate-light)' }}>{dayStr}, {dateStr}</span>
        <span style={{ fontSize: 11, color: 'var(--gold)', opacity: 0.8 }}>{offset}</span>
      </div>
    </div>
  )
}

// ─── Main Converter Component ─────────────────────────────────────────────────

interface ConversionRow {
  id: string
  zone: string
  result: string
}

function getNow(): string {
  const now = new Date()
  const y = now.getFullYear()
  const mo = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const h = String(now.getHours()).padStart(2, '0')
  const mi = String(now.getMinutes()).padStart(2, '0')
  return `${y}-${mo}-${d}T${h}:${mi}`
}

function detectLocalZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return 'UTC'
  }
}

// ─── Ad Banner ────────────────────────────────────────────────────────────────

function AdBanner({ width, height, label }: { width: string; height: number; label: string }) {
  return (
    <div
      className="ad-zone"
      style={{ width, height, minHeight: height }}
      role="complementary"
      aria-label="Advertisement"
    >
      {/* Replace this div with your Google AdSense <ins> tag */}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M3 9h18M9 21V9" />
      </svg>
      <span>{label}</span>
      <span style={{ fontSize: 10, opacity: 0.6 }}>AdSense · 728×90</span>
    </div>
  )
}

// ─── Meeting Planner ──────────────────────────────────────────────────────────

function MeetingPlanner() {
  const [zones, setZones] = useState(['America/New_York', 'Europe/London', 'Asia/Tokyo'])
  const [selectedDate, setSelectedDate] = useState(() => getNow().split('T')[0])
  const hours = Array.from({ length: 24 }, (_, i) => i)

  function isBusinessHour(h: number, zone: string, date: string): boolean {
    const refDate = new Date(`${date}T12:00:00`)
    const localH = parseInt(refDate.toLocaleString('en-US', { timeZone: zone, hour: 'numeric', hour12: false }), 10)
    const diff = h - localH
    const adjusted = ((localH + (h - parseInt(refDate.toLocaleString('en-US', { timeZone: 'UTC', hour: 'numeric', hour12: false })))) + 24) % 24
    return adjusted >= 9 && adjusted <= 17
  }

  function getHourInZone(utcH: number, zone: string, date: string): number {
    const ref = new Date(`${date}T${String(utcH).padStart(2, '0')}:00:00Z`)
    return parseInt(ref.toLocaleString('en-US', { timeZone: zone, hour: 'numeric', hour12: false }), 10)
  }

  const isOverlap = (utcH: number) =>
    zones.every((z) => {
      const h = getHourInZone(utcH, z, selectedDate)
      return h >= 9 && h <= 17
    })

  return (
    <div
      className="glass-card p-6 md:p-8"
      style={{ animation: 'fadeInUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 400ms both' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            background: 'linear-gradient(135deg, var(--gold-pale) 0%, var(--gold-light) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22,
              fontWeight: 500,
              color: 'var(--slate)',
              margin: 0,
            }}
          >
            Meeting Planner
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--slate-light)' }}>
            Find overlapping business hours across time zones
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <input
          type="date"
          className="tz-select"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{ flex: '0 0 auto' }}
        />
        {zones.map((z, i) => (
          <select
            key={i}
            className="tz-select"
            value={z}
            onChange={(e) => {
              const next = [...zones]
              next[i] = e.target.value
              setZones(next)
            }}
            style={{ flex: '1 1 160px', maxWidth: 220 }}
          >
            {POPULAR_ZONES.map((tz) => (
              <option key={tz.zone} value={tz.zone}>
                {tz.label} ({tz.abbr})
              </option>
            ))}
          </select>
        ))}
      </div>

      {/* Hour grid */}
      <div style={{ overflowX: 'auto', paddingBottom: 8 }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '2px 4px', minWidth: 600 }}>
          <thead>
            <tr>
              <td style={{ width: 120, fontSize: 11, color: 'var(--slate-light)', paddingBottom: 6, fontWeight: 500 }}>
                TIMEZONE
              </td>
              {hours.map((h) => (
                <td
                  key={h}
                  style={{
                    textAlign: 'center',
                    fontSize: 10,
                    color: isOverlap(h) ? 'var(--gold)' : 'var(--slate-light)',
                    fontWeight: isOverlap(h) ? 600 : 400,
                    paddingBottom: 6,
                    minWidth: 26,
                  }}
                >
                  {h === 0 || h % 6 === 0 ? `${h}h` : ''}
                </td>
              ))}
            </tr>
          </thead>
          <tbody>
            {zones.map((zone, zi) => {
              const city = POPULAR_ZONES.find((p) => p.zone === zone)
              return (
                <tr key={zi}>
                  <td style={{ fontSize: 12, color: 'var(--slate)', fontWeight: 500, paddingRight: 8, whiteSpace: 'nowrap' }}>
                    {city?.label ?? zone.split('/')[1]}
                  </td>
                  {hours.map((utcH) => {
                    const localH = getHourInZone(utcH, zone, selectedDate)
                    const isBusiness = localH >= 9 && localH <= 17
                    const overlap = isOverlap(utcH)
                    return (
                      <td key={utcH} style={{ padding: '0 1px' }}>
                        <div
                          style={{
                            height: 28,
                            borderRadius: 5,
                            background: overlap
                              ? 'linear-gradient(135deg, var(--gold-pale), var(--gold-light))'
                              : isBusiness
                              ? 'rgba(184,151,90,0.15)'
                              : 'rgba(44,58,74,0.07)',
                            transition: 'background 0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 9,
                            color: overlap ? 'var(--gold)' : 'transparent',
                            fontWeight: 700,
                          }}
                          title={`${city?.label ?? zone}: ${String(localH).padStart(2, '0')}:00`}
                        >
                          {overlap && localH}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--slate-light)' }}>
          <div style={{ width: 14, height: 14, borderRadius: 3, background: 'linear-gradient(135deg, var(--gold-pale), var(--gold-light))' }} />
          All-overlap window
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--slate-light)' }}>
          <div style={{ width: 14, height: 14, borderRadius: 3, background: 'rgba(184,151,90,0.15)' }} />
          Business hours (9–17)
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--slate-light)' }}>
          <div style={{ width: 14, height: 14, borderRadius: 3, background: 'rgba(44,58,74,0.07)' }} />
          Outside hours
        </div>
      </div>
    </div>
  )
}

// ─── Main Time Converter ──────────────────────────────────────────────────────

function MainConverter() {
  const [fromZone, setFromZone] = useState(detectLocalZone)
  const [inputDateTime, setInputDateTime] = useState(getNow)
  const [toRows, setToRows] = useState<ConversionRow[]>([
    { id: '1', zone: 'America/New_York', result: '' },
    { id: '2', zone: 'Europe/London', result: '' },
    { id: '3', zone: 'Asia/Tokyo', result: '' },
  ])
  const [use12h, setUse12h] = useState(true)
  const [animKey, setAnimKey] = useState(0)

  const computeResults = useCallback(() => {
    setToRows((rows) =>
      rows.map((row) => ({
        ...row,
        result: convertTime(inputDateTime, fromZone, row.zone),
      })),
    )
    setAnimKey((k) => k + 1)
  }, [inputDateTime, fromZone])

  useEffect(() => {
    computeResults()
  }, [computeResults])

  function addRow() {
    const unusedZone = POPULAR_ZONES.find((z) => !toRows.some((r) => r.zone === z.zone))
    setToRows([
      ...toRows,
      { id: Date.now().toString(), zone: unusedZone?.zone ?? 'UTC', result: '' },
    ])
  }

  function removeRow(id: string) {
    if (toRows.length <= 1) return
    setToRows(toRows.filter((r) => r.id !== id))
  }

  function updateRowZone(id: string, zone: string) {
    setToRows(toRows.map((r) => (r.id === id ? { ...r, zone } : r)))
  }

  function setNow() {
    setInputDateTime(getNow())
  }

  return (
    <div
      className="glass-card p-6 md:p-8"
      style={{ animation: 'fadeInUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 100ms both' }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'linear-gradient(135deg, var(--gold-pale) 0%, var(--gold-light) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          </div>
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 500,
                color: 'var(--slate)',
                margin: 0,
              }}
            >
              Time Converter
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--slate-light)' }}>
              Convert across any time zone instantly
            </p>
          </div>
        </div>
        {/* 12h / 24h toggle */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(44,58,74,0.07)',
            borderRadius: 10,
            padding: 3,
            gap: 2,
          }}
        >
          {['12h', '24h'].map((mode) => (
            <button
              key={mode}
              onClick={() => setUse12h(mode === '12h')}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontFamily: 'var(--font-body)',
                fontWeight: 500,
                transition: 'all 0.2s ease',
                background:
                  (mode === '12h') === use12h
                    ? 'white'
                    : 'transparent',
                color:
                  (mode === '12h') === use12h
                    ? 'var(--gold)'
                    : 'var(--slate-light)',
                boxShadow: (mode === '12h') === use12h ? 'var(--shadow-warm)' : 'none',
              }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* FROM section */}
      <div
        style={{
          background: 'rgba(255,255,255,0.5)',
          border: '1px solid rgba(184,151,90,0.2)',
          borderRadius: 16,
          padding: '20px 20px',
          marginBottom: 20,
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 14, textTransform: 'uppercase' }}>
          Convert From
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="datetime-local"
            className="time-input"
            value={inputDateTime}
            onChange={(e) => setInputDateTime(e.target.value)}
            style={{ flex: '1 1 200px', minWidth: 200 }}
          />
          <select
            className="tz-select"
            value={fromZone}
            onChange={(e) => setFromZone(e.target.value)}
            style={{ flex: '1 1 200px', minWidth: 200 }}
          >
            {POPULAR_ZONES.map((tz) => (
              <option key={tz.zone} value={tz.zone}>
                {tz.label} — {tz.abbr} ({getOffset(tz.zone)})
              </option>
            ))}
          </select>
          <button className="btn-outline" onClick={setNow} style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            Use Now
          </button>
        </div>
      </div>

      {/* Arrow */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--gold-pale) 0%, var(--gold-light) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-gold)',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <polyline points="19 12 12 19 5 12" />
          </svg>
        </div>
      </div>

      {/* TO rows */}
      <div
        style={{
          background: 'rgba(255,255,255,0.5)',
          border: '1px solid rgba(184,151,90,0.2)',
          borderRadius: 16,
          padding: '20px 20px',
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 14, textTransform: 'uppercase' }}>
          Convert To
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {toRows.map((row, idx) => (
            <div
              key={row.id}
              style={{
                display: 'flex',
                gap: 10,
                alignItems: 'center',
                flexWrap: 'wrap',
                animation: `fadeInUp 0.4s cubic-bezier(0.22,1,0.36,1) ${idx * 50}ms both`,
              }}
            >
              <select
                className="tz-select"
                value={row.zone}
                onChange={(e) => updateRowZone(row.id, e.target.value)}
                style={{ flex: '1 1 200px', minWidth: 200 }}
              >
                {POPULAR_ZONES.map((tz) => (
                  <option key={tz.zone} value={tz.zone}>
                    {tz.label} — {tz.abbr} ({getOffset(tz.zone)})
                  </option>
                ))}
              </select>
              <div
                key={`${animKey}-${row.id}`}
                className="result-slide"
                style={{
                  flex: '1 1 220px',
                  fontFamily: 'var(--font-display)',
                  fontSize: 19,
                  fontWeight: 400,
                  color: 'var(--charcoal)',
                  letterSpacing: '0.02em',
                  background: 'rgba(255,255,255,0.7)',
                  border: '1px solid rgba(184,151,90,0.2)',
                  borderRadius: 12,
                  padding: '9px 14px',
                  minWidth: 220,
                }}
              >
                {row.result || <span style={{ color: 'var(--slate-light)', fontSize: 14 }}>Select date & time above</span>}
              </div>
              <button
                onClick={() => removeRow(row.id)}
                disabled={toRows.length <= 1}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  border: '1px solid rgba(184,151,90,0.3)',
                  background: 'transparent',
                  cursor: toRows.length <= 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: toRows.length <= 1 ? 0.3 : 0.7,
                  transition: 'all 0.2s',
                  flexShrink: 0,
                }}
                aria-label="Remove row"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--slate-mid)" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
        <button
          className="btn-outline"
          onClick={addRow}
          style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Time Zone
        </button>
      </div>
    </div>
  )
}

// ─── Newsletter CTA ───────────────────────────────────────────────────────────

function NewsletterCTA() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  return (
    <div
      className="glass-card p-6 md:p-8"
      style={{
        background: 'linear-gradient(135deg, rgba(255,252,246,0.9) 0%, rgba(237,217,163,0.25) 100%)',
        animation: 'fadeInUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 500ms both',
        textAlign: 'center',
      }}
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.5"
        style={{ margin: '0 auto 12px' }}
      >
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
      <h3
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 22,
          fontWeight: 500,
          color: 'var(--slate)',
          marginBottom: 6,
        }}
      >
        Stay in Sync with the World
      </h3>
      <p style={{ fontSize: 14, color: 'var(--slate-light)', marginBottom: 20, maxWidth: 400, margin: '0 auto 20px' }}>
        Get weekly tips on remote work, global scheduling, and productivity across time zones.
      </p>

      {submitted ? (
        <div style={{ color: 'var(--gold)', fontWeight: 500, fontSize: 15 }}>
          You're on the list — welcome aboard.
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', maxWidth: 440, margin: '0 auto' }}>
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              flex: '1 1 200px',
              padding: '11px 16px',
              borderRadius: 12,
              border: error ? '1px solid #c0392b' : '1px solid rgba(184,151,90,0.3)',
              background: 'rgba(255,255,255,0.7)',
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--slate)',
              outline: 'none',
            }}
          />
          <button type="submit" className="btn-gold">
            Subscribe Free
          </button>
        </form>
      )}
      {error && <p style={{ color: '#c0392b', fontSize: 12, marginTop: 8 }}>{error}</p>}
    </div>
  )
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function TimeConverterApp() {
  const [now, setNow] = useState(new Date())
  const [use12h, setUse12h] = useState(true)
  const [currentTab, setCurrentTab] = useState<'converter' | 'world' | 'meeting'>('converter')

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const localTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: use12h,
  })
  const localDate = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  const localZone = detectLocalZone()

  const [timePart, period] = use12h ? [localTime.slice(0, -3), localTime.slice(-2)] : [localTime, '']

  const TABS = [
    { id: 'converter', label: 'Converter' },
    { id: 'world', label: 'World Clock' },
    { id: 'meeting', label: 'Meeting Planner' },
  ] as const

  return (
    <div className="marble-bg" style={{ minHeight: '100vh' }}>
      {/* Top Ad Banner */}
      <div style={{ padding: '16px 24px 0', maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'center' }}>
        <AdBanner width="100%" height={70} label="Advertisement · 728×90 leaderboard" />
      </div>

      {/* Hero Header */}
      <header
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '40px 24px 24px',
          textAlign: 'center',
          animation: 'fadeIn 0.8s ease both',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'linear-gradient(135deg, var(--gold-pale) 0%, var(--gold) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-gold)',
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 5vw, 46px)',
              fontWeight: 300,
              color: 'var(--charcoal)',
              margin: 0,
              letterSpacing: '-0.01em',
            }}
          >
            <em style={{ fontStyle: 'italic' }}>Timezone</em>{' '}
            <span style={{ fontWeight: 500 }}>Atlas</span>
          </h1>
        </div>

        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            color: 'var(--slate-light)',
            maxWidth: 520,
            margin: '0 auto 28px',
            lineHeight: 1.6,
          }}
        >
          The world's most refined time zone converter — convert, compare, and plan across every timezone.
        </p>

        {/* Live local clock */}
        <div
          className="glass-card"
          style={{
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: 12,
            padding: '16px 32px',
            animation: 'fadeInUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 200ms both',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 48,
              fontWeight: 300,
              color: 'var(--charcoal)',
              letterSpacing: '0.02em',
              lineHeight: 1,
            }}
          >
            {timePart}
          </span>
          {period && (
            <span style={{ fontFamily: 'var(--font-body)', fontSize: 16, color: 'var(--gold)', fontWeight: 600 }}>
              {period}
            </span>
          )}
          <div style={{ borderLeft: '1px solid rgba(184,151,90,0.3)', paddingLeft: 12, textAlign: 'left' }}>
            <div style={{ fontSize: 13, color: 'var(--slate)', fontWeight: 500, marginBottom: 2 }}>
              {localZone.replace('_', ' ')}
            </div>
            <div style={{ fontSize: 12, color: 'var(--slate-light)' }}>{localDate}</div>
          </div>
        </div>
      </header>

      {/* Gold divider */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
        <hr className="gold-divider" />
      </div>

      {/* Tabs */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.5)', borderRadius: 14, padding: 4, width: 'fit-content', border: '1px solid rgba(184,151,90,0.15)' }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              style={{
                padding: '9px 22px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                fontWeight: 500,
                transition: 'all 0.25s ease',
                background: currentTab === tab.id
                  ? 'linear-gradient(135deg, var(--gold-pale) 0%, rgba(255,255,255,0.95) 100%)'
                  : 'transparent',
                color: currentTab === tab.id ? 'var(--gold)' : 'var(--slate-light)',
                boxShadow: currentTab === tab.id ? 'var(--shadow-warm), var(--shadow-gold)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '20px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
          {currentTab === 'converter' && <MainConverter />}
          {currentTab === 'world' && (
            <div style={{ animation: 'fadeIn 0.4s ease both' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: 16,
                  marginBottom: 20,
                }}
              >
                {WORLD_CLOCK_CITIES.map((city, i) => (
                  <WorldClockCard
                    key={city.zone}
                    city={city}
                    use12h={use12h}
                    now={now}
                    delay={i * 60}
                  />
                ))}
              </div>
              {/* Sidebar Ad */}
              <AdBanner width="100%" height={90} label="Advertisement · 728×90 leaderboard" />
            </div>
          )}
          {currentTab === 'meeting' && <MeetingPlanner />}
        </div>

        {/* Bottom content — always visible */}
        <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
          <NewsletterCTA />

          {/* Feature callouts */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 14,
              animation: 'fadeInUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 600ms both',
            }}
          >
            {[
              {
                icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <polyline points="12 7 12 12 15 15" />
                  </svg>
                ),
                title: 'All Time Zones',
                desc: '340+ IANA timezones with live UTC offsets and DST support.',
              },
              {
                icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                ),
                title: 'Meeting Planner',
                desc: 'Instantly see business hour overlaps for your global team.',
              },
              {
                icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
                    <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z" />
                    <path d="M2 12h20M12 2a15 15 0 0 1 0 20A15 15 0 0 1 12 2z" />
                  </svg>
                ),
                title: 'World Clock',
                desc: 'Live time display for 8 major global cities at a glance.',
              },
              {
                icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
                    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                    <line x1="4" y1="22" x2="4" y2="15" />
                  </svg>
                ),
                title: 'No Ads in Converter',
                desc: 'Clean interface — ads only in non-essential zones.',
              },
            ].map((f, i) => (
              <div
                key={i}
                className="glass-card"
                style={{ padding: '18px 20px', display: 'flex', gap: 14, alignItems: 'flex-start' }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: 'rgba(237,217,163,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {f.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 15,
                      fontWeight: 500,
                      color: 'var(--slate)',
                      marginBottom: 4,
                    }}
                  >
                    {f.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--slate-light)', lineHeight: 1.5 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom leaderboard ad */}
          <AdBanner width="100%" height={90} label="Advertisement · 728×90 leaderboard" />
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '24px 24px 40px',
          borderTop: '1px solid rgba(184,151,90,0.15)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 500,
              color: 'var(--charcoal)',
            }}
          >
            <em>Timezone</em> Atlas
          </span>
          <span className="tag-badge">Free</span>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          {['Privacy', 'Terms', 'Advertise', 'Contact'].map((link) => (
            <a
              key={link}
              href="#"
              style={{
                fontSize: 12,
                color: 'var(--slate-light)',
                textDecoration: 'none',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--gold)')}
              onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--slate-light)')}
            >
              {link}
            </a>
          ))}
        </div>
        <div style={{ fontSize: 11, color: 'var(--slate-light)' }}>
          © {new Date().getFullYear()} Timezone Atlas
        </div>
      </footer>
    </div>
  )
}
