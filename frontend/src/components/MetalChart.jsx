import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function MetalChart({ current, future }) {
  if (!current?.metals || !future?.metals) return null
  const data = ['Pb', 'As', 'Cd', 'Hg', 'Cr'].map((m) => ({
    metal: m,
    current: current.metals[m] ?? 0,
    future: future.metals[m] ?? 0,
  }))
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="metal" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="current" fill="#2563eb" name="Current (mg/L)" />
          <Bar dataKey="future" fill="#f59e0b" name="Predicted (mg/L)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
