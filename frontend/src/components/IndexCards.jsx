import { INDEX_INFO } from '../utils/metalInfo'

function getThreshold(key, value) {
  const thresholds = INDEX_INFO[key]?.thresholds || []
  for (const t of thresholds) {
    if (value <= t.max) return t
  }
  return thresholds[thresholds.length - 1]
}

function GaugeArc({ value, max, color }) {
  const pct = Math.min(value / max, 1)
  const angle = pct * 180
  const r = 50
  const cx = 60, cy = 58
  const rad = (a) => (Math.PI * (180 - a)) / 180
  const x = cx + r * Math.cos(rad(angle))
  const y = cy - r * Math.sin(rad(angle))
  const large = angle > 90 ? 1 : 0

  return (
    <svg viewBox="0 0 120 70" className="w-full max-w-[140px] mx-auto">
      <path d="M 10 58 A 50 50 0 0 1 110 58" fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
      {pct > 0.01 && (
        <path
          d={`M 10 58 A 50 50 0 ${large} 1 ${x} ${y}`}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      )}
      <text x="60" y="52" textAnchor="middle" className="text-lg font-bold fill-slate-800" style={{ fontSize: 14 }}>
        {value?.toFixed?.(1) ?? value}
      </text>
    </svg>
  )
}

function TrendBadge({ current, future }) {
  if (current == null || future == null) return null
  const diff = future - current
  const pct = current !== 0 ? ((diff / current) * 100).toFixed(1) : 0
  const improving = diff < 0
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
      improving ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
    }`}>
      {improving ? '↓' : '↑'} {Math.abs(pct)}% predicted
    </span>
  )
}

const COLOR_MAP = { green: '#10b981', lime: '#84cc16', yellow: '#eab308', orange: '#f97316', red: '#ef4444' }

export default function IndexCards({ current, future, title = 'Pollution Indices' }) {
  if (!current && !future) return null

  const items = [
    { key: 'hpi', cur: current?.hpi, fut: future?.hpi, cls: future?.hpi_class, max: 150 },
    { key: 'hei', cur: current?.hei, fut: future?.hei, cls: future?.hei_class, max: 100 },
    { key: 'npi', cur: current?.npi, fut: future?.npi, cls: future?.npi_class, max: 5 },
  ]

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-1">{title}</h3>
      <p className="text-xs text-slate-400 mb-4">Current reading → AI predicted future level</p>
      <div className="grid grid-cols-3 gap-4">
        {items.map((i) => {
          const info = INDEX_INFO[i.key]
          const threshold = getThreshold(i.key, i.fut ?? i.cur ?? 0)
          const color = COLOR_MAP[threshold.color] || '#64748b'
          return (
            <div key={i.key} className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-4 hover:shadow-md transition-shadow">
              <GaugeArc value={i.fut ?? i.cur} max={i.max} color={color} />
              <div className="text-center mt-1">
                <div className="text-xs font-bold text-slate-600">{info.short}</div>
                <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{info.label}</div>
                <div className="text-sm font-semibold text-slate-700 mt-2">
                  {i.cur != null ? `${i.cur} → ${i.fut}` : '—'}
                </div>
                <div className="mt-2 flex flex-col items-center gap-1">
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: color + '22', color }}>
                    {i.cls || threshold.label}
                  </span>
                  <TrendBadge current={i.cur} future={i.fut} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
