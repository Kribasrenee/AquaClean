import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getModelMetrics } from '../api/client'

const MODEL_LABELS = {
  linear_regression: 'Linear Regression',
  decision_tree: 'Decision Tree',
  random_forest: 'Random Forest',
  xgboost: 'XGBoost',
  svr: 'SVR',
  gradient_boosting: 'Gradient Boosting',
  ann: 'ANN (MLP)',
  lstm: 'LSTM (DL)',
  hybrid: 'Hybrid Ensemble',
}

const TYPE_MAP = {
  linear_regression: 'ML', decision_tree: 'ML', random_forest: 'ML',
  xgboost: 'ML', svr: 'ML', gradient_boosting: 'ML',
  ann: 'DL', lstm: 'DL', hybrid: 'Ensemble',
}

export default function Models() {
  const [data, setData] = useState({ metrics: {}, hybrid_weights: {} })

  useEffect(() => {
    getModelMetrics().then((r) => setData(r.data)).catch(() => {})
  }, [])

  const chartData = Object.entries(data.metrics || {})
    .filter(([k]) => k !== 'hybrid')
    .map(([k, m]) => ({ name: MODEL_LABELS[k] || k, r2: m.r2, type: TYPE_MAP[k] || 'ML' }))
    .sort((a, b) => b.r2 - a.r2)

  const colors = { ML: '#2563eb', DL: '#7c3aed', Ensemble: '#059669' }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">AI Model Performance</h2>
        <p className="text-sm text-slate-500 mt-1">8 machine learning and deep learning models compared on water quality dataset</p>
      </div>

      <div className="card h-72">
        <h3 className="text-sm font-semibold mb-3">R² Score Comparison</h3>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 120 }}>
            <XAxis type="number" domain={[0, 1]} />
            <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="r2" radius={[0, 4, 4, 0]}>
              {chartData.map((e, i) => (
                <Cell key={i} fill={colors[e.type] || '#64748b'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b">
              <th className="pb-2">Model</th><th className="pb-2">Type</th>
              <th className="pb-2">MAE</th><th className="pb-2">RMSE</th><th className="pb-2">MSE</th><th className="pb-2">R²</th>
              <th className="pb-2">Hybrid Weight</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(data.metrics || {}).map(([k, m]) => (
              <tr key={k} className={`border-b ${k === 'hybrid' ? 'bg-green-50 font-medium' : ''}`}>
                <td className="py-2">{MODEL_LABELS[k] || k}</td>
                <td><span className="text-xs px-2 py-0.5 rounded bg-slate-100">{TYPE_MAP[k] || 'ML'}</span></td>
                <td>{m.mae}</td><td>{m.rmse}</td><td>{m.mse}</td><td>{m.r2}</td>
                <td>{data.hybrid_weights[k] ? `${(data.hybrid_weights[k] * 100).toFixed(1)}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold mb-2">Traditional ML (6)</h3>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>Linear Regression</li><li>Decision Tree</li><li>Random Forest</li>
            <li>XGBoost</li><li>SVR</li><li>Gradient Boosting</li>
          </ul>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-2">Deep Learning (2)</h3>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>ANN — Multi-Layer Perceptron (128-64-32)</li>
            <li>LSTM — Sequential temporal prediction</li>
          </ul>
          <p className="text-xs text-slate-400 mt-3">+ Hybrid ensemble from top 3 by R²</p>
        </div>
      </div>
    </div>
  )
}
