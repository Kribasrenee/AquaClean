import { statusBadge } from '../utils/constants'

const STATUS_STYLES = {
  Safe: { bg: 'from-emerald-500 to-teal-600', label: 'Safe' },
  Moderate: { bg: 'from-yellow-500 to-amber-600', label: 'Moderate' },
  Contaminated: { bg: 'from-orange-500 to-red-500', label: 'Contaminated' },
  Unsafe: { bg: 'from-red-600 to-rose-700', label: 'Unsafe' },
}

function StatusCard({ title, status, subtitle }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.Moderate
  return (
    <div className={`rounded-xl bg-gradient-to-r ${s.bg} text-white p-4 shadow-md`}>
      <div className="text-xs uppercase tracking-wide opacity-80">{title}</div>
      <div className="mt-1">
        <span className="text-xl font-bold">{s.label}</span>
      </div>
      {subtitle && <p className="text-xs mt-2 opacity-90 leading-relaxed">{subtitle}</p>}
    </div>
  )
}

export default function QualityStatusBanner({ currentStatus, futureStatus, alert }) {
  const futureSubtitle = alert?.future_outlook || (
    futureStatus === 'Safe'
      ? 'All predicted metal levels within WHO safe limits'
      : `Predicted classification: ${futureStatus}`
  )

  const currentSubtitle =
    currentStatus === 'Safe'
      ? 'All metals within WHO drinking water guidelines'
      : currentStatus === 'Unsafe'
        ? 'Do NOT drink — metals exceed safe limits'
        : 'Some metals above recommended levels'

  return (
    <div className="grid grid-cols-2 gap-4">
      <StatusCard title="Current Water Status" status={currentStatus} subtitle={currentSubtitle} />
      <StatusCard title="Future Prediction" status={futureStatus} subtitle={futureSubtitle} />
    </div>
  )
}

export function AlertPanel({ alert, currentStatus, futureStatus }) {
  if (!alert) return null
  const styles = {
    CRITICAL: { box: 'border-red-400 bg-gradient-to-r from-red-50 to-rose-50', title: 'text-red-900' },
    HIGH: { box: 'border-orange-400 bg-gradient-to-r from-orange-50 to-amber-50', title: 'text-orange-900' },
    MODERATE: { box: 'border-yellow-400 bg-gradient-to-r from-yellow-50 to-amber-50', title: 'text-yellow-900' },
    LOW: { box: 'border-green-400 bg-gradient-to-r from-green-50 to-emerald-50', title: 'text-green-900' },
  }
  const s = styles[alert.level] || styles.LOW

  return (
    <div className={`rounded-xl border-2 p-5 ${s.box}`}>
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={`font-bold text-sm ${s.title}`}>
              {alert.level === 'LOW' ? 'Current: All Clear' : `${alert.level} — Current Water Alert`}
            </span>
            {currentStatus && (
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusBadge(currentStatus)}`}>
                Now: {currentStatus}
              </span>
            )}
            {futureStatus && (
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusBadge(futureStatus)}`}>
                Future: {futureStatus}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed font-medium">{alert.message}</p>

          {alert.future_outlook && (
            <div className={`mt-3 p-3 rounded-lg text-xs leading-relaxed ${
              futureStatus === 'Safe' && currentStatus !== 'Safe'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                : 'bg-white/60 text-slate-700 border border-slate-200'
            }`}>
              <strong>Future outlook:</strong> {alert.future_outlook}
            </div>
          )}

          {alert.recommendations?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold mb-2 opacity-70">Recommended actions:</p>
              <ul className="space-y-1.5">
                {alert.recommendations.slice(0, 4).map((r, i) => (
                  <li key={i} className="text-xs flex items-start gap-2">
                    <span className="text-teal-600 font-bold mt-0.5">→</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
