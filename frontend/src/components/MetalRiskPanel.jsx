import { useState } from 'react'
import { analyzeMetals, RISK_COLORS, RISK_BAR_COLORS } from '../utils/metalInfo'

export default function MetalRiskPanel({ metalsData, title = 'Heavy Metal Analysis' }) {
  const [expanded, setExpanded] = useState(null)
  const metals = analyzeMetals(metalsData)
  if (!metals.length) return null

  const highCount = metals.filter((m) => m.exceedsWHO).length

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-800">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Compared against WHO drinking water safety limits
          </p>
        </div>
        {highCount > 0 ? (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-100 text-red-700 animate-pulse">
            {highCount} metal{highCount > 1 ? 's' : ''} above safe limit
          </span>
        ) : (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
            All within safe limits
          </span>
        )}
      </div>

      <div className="space-y-3">
        {metals.map((m) => {
          const barPct = Math.min((m.ratio / 15) * 100, 100)
          const isOpen = expanded === m.symbol
          return (
            <div
              key={m.symbol}
              className={`rounded-lg border p-3 cursor-pointer transition-all hover:shadow-sm ${RISK_COLORS[m.risk]}`}
              onClick={() => setExpanded(isOpen ? null : m.symbol)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{m.symbol}</span>
                  <span className="text-xs opacity-80">{m.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold">{m.value} mg/L</span>
                  <span className="text-xs ml-2 opacity-70">limit: {m.whoLimit}</span>
                </div>
              </div>

              <div className="relative h-2.5 bg-white/60 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${RISK_BAR_COLORS[m.risk]}`}
                  style={{ width: `${barPct}%` }}
                />
                <div
                  className="absolute top-0 h-full w-0.5 bg-slate-800/40"
                  style={{ left: `${Math.min((1 / 15) * 100, 100)}%` }}
                  title="WHO safe limit"
                />
              </div>

              <div className="flex justify-between mt-1.5 text-xs">
                <span className="font-medium">
                  {m.exceedsWHO
                    ? `${m.timesAbove}× above WHO limit`
                    : 'Within safe limit'}
                </span>
                <span className="opacity-60">{isOpen ? '▲ hide' : '▼ details'}</span>
              </div>

              {isOpen && (
                <div className="mt-3 pt-3 border-t border-current/10 text-xs space-y-2 animate-fadeIn">
                  <p><strong>Health impact:</strong> {m.healthImpact}</p>
                  <p><strong>Common sources:</strong> {m.sources}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Explains CURRENT water safety — never uses future status for the heading */
export function ContaminationExplainer({ metalsData, currentStatus, futureMetalsData, futureStatus }) {
  const metals = analyzeMetals(metalsData)
  const high = metals.filter((m) => m.exceedsWHO)
  const futureHigh = futureMetalsData ? analyzeMetals(futureMetalsData).filter((m) => m.exceedsWHO) : []

  const isCurrentlySafe = high.length === 0 && (currentStatus === 'Safe' || !currentStatus)

  if (isCurrentlySafe) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <h3 className="font-semibold text-emerald-800 mb-2">Current Water is Safe</h3>
        <p className="text-sm text-emerald-700">
          All monitored heavy metals are within WHO drinking water guidelines. Safe for consumption with routine monitoring.
        </p>
        {futureStatus === 'Safe' && (
          <p className="text-xs text-emerald-600 mt-2">
            Future prediction also indicates water will remain within safe limits.
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-red-200 bg-gradient-to-br from-red-50 to-orange-50 p-5">
        <h3 className="font-semibold text-red-900 mb-1">
          Why is current water {currentStatus?.toLowerCase() || 'unsafe'}?
        </h3>
        <p className="text-xs text-red-700/70 mb-4">
          Based on <strong>current</strong> readings — drinking this water today poses serious health risks:
        </p>
        <div className="space-y-3">
          {high.map((m) => (
            <div key={m.symbol} className="bg-white/80 rounded-lg p-3 border border-red-100">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-red-800">{m.name} ({m.symbol})</span>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                  {m.timesAbove}× over limit
                </span>
              </div>
              <p className="text-sm text-slate-700">
                Current level: <strong>{m.value} mg/L</strong> — WHO safe limit is only <strong>{m.whoLimit} mg/L</strong>.
              </p>
              <p className="text-xs text-slate-600 mt-1">{m.healthImpact}</p>
            </div>
          ))}
        </div>
        {(currentStatus === 'Unsafe' || high.length >= 3) && (
          <div className="mt-4 p-3 bg-red-100 rounded-lg text-sm text-red-900 font-medium">
            Do NOT drink or cook with this water today. Use an alternate source and notify local authorities.
          </div>
        )}
      </div>

      {futureStatus === 'Safe' && futureHigh.length === 0 && high.length > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <h3 className="font-semibold text-emerald-800 mb-2">
            Future Prediction: Safe
          </h3>
          <p className="text-sm text-emerald-700">
            Although current water is contaminated, the AI model predicts that future heavy metal levels
            will drop within WHO safe limits — likely due to dilution, treatment, or reduced contamination sources.
          </p>
          <p className="text-xs text-emerald-600 mt-2">
            Note: Do not consume current water until it actually tests safe. Future prediction is a forecast, not current reality.
          </p>
        </div>
      )}
    </div>
  )
}
