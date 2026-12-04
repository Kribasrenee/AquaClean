import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, CartesianGrid, ReferenceLine,
} from 'recharts'
import { METAL_INFO } from '../utils/metalInfo'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs">
      <p className="font-bold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value?.toFixed(4)} mg/L
        </p>
      ))}
    </div>
  )
}

export default function FutureForecastChart({ current, future }) {
  if (!current?.metals || !future?.metals) return null

  const barData = ['Pb', 'As', 'Cd', 'Hg', 'Cr'].map((m) => ({
    metal: m,
    current: current.metals[m] ?? 0,
    predicted: future.metals[m] ?? 0,
    whoLimit: METAL_INFO[m]?.whoLimit ?? 0,
  }))

  const trendData = ['Pb', 'As', 'Cd', 'Hg', 'Cr'].map((m) => ({
    metal: m,
    Now: current.metals[m] ?? 0,
    Future: future.metals[m] ?? 0,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-800 mb-1">Current vs Predicted Metal Levels</h3>
        <p className="text-xs text-slate-500 mb-3">Blue = now, Orange = AI-predicted future, Red dashed = WHO safe limit</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="metal" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} label={{ value: 'mg/L', angle: -90, position: 'insideLeft', style: { fontSize: 11 } }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="current" fill="#2563eb" name="Current" radius={[4, 4, 0, 0]} />
              <Bar dataKey="predicted" fill="#f59e0b" name="Predicted Future" radius={[4, 4, 0, 0]} />
              <Bar dataKey="whoLimit" fill="#ef4444" name="WHO Limit" radius={[4, 4, 0, 0]} opacity={0.4} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-800 mb-1">Future Contamination Trend</h3>
        <p className="text-xs text-slate-500 mb-3">Projected change in each heavy metal concentration</p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="metal" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="Now" stroke="#2563eb" strokeWidth={2} dot={{ r: 5 }} />
              <Line type="monotone" dataKey="Future" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 3" dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export function IndexTrendChart({ current, future }) {
  if (!current || !future) return null
  const data = [
    { index: 'HPI', current: current.hpi, future: future.hpi },
    { index: 'HEI', current: current.hei, future: future.hei },
    { index: 'NPI', current: current.npi, future: future.npi },
  ]
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="index" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="current" fill="#2563eb" name="Current" radius={[4, 4, 0, 0]} />
          <Bar dataKey="future" fill="#f59e0b" name="Predicted" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
