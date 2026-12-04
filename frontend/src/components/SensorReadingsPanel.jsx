/** Display pH, temperature, and other sensor-readable water quality values. */

export const SENSOR_FIELDS = [
  { key: 'ph', label: 'pH', unit: '', hint: 'Ideal 6.5 – 8.5' },
  { key: 'temperature', label: 'Temperature', unit: '°C', hint: 'Water temperature' },
  { key: 'tds', label: 'TDS', unit: 'ppm', hint: 'Total dissolved solids' },
  { key: 'turbidity', label: 'Turbidity', unit: 'NTU', hint: 'Water clarity' },
  { key: 'conductivity', label: 'Conductivity', unit: 'µS/cm', hint: 'Ionic content' },
]

function phStatus(value) {
  if (value == null || Number.isNaN(Number(value))) return null
  const v = Number(value)
  if (v >= 6.5 && v <= 8.5) return { text: 'Normal', cls: 'bg-emerald-100 text-emerald-800' }
  if (v >= 6.0 && v < 6.5) return { text: 'Slightly acidic', cls: 'bg-amber-100 text-amber-800' }
  if (v > 8.5 && v <= 9.0) return { text: 'Slightly alkaline', cls: 'bg-amber-100 text-amber-800' }
  return { text: 'Out of range', cls: 'bg-red-100 text-red-800' }
}

export default function SensorReadingsPanel({ sensors, title = 'Sensor Readings' }) {
  if (!sensors) return null

  const hasAny = SENSOR_FIELDS.some((f) => sensors[f.key] != null && sensors[f.key] !== '')
  if (!hasAny) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 mb-4">
        Values commonly measured by IoT water sensors (pH, TDS, turbidity, conductivity, temperature)
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {SENSOR_FIELDS.map((f) => {
          const raw = sensors[f.key]
          if (raw == null || raw === '') return null
          const num = Number(raw)
          const display = Number.isFinite(num) ? num : raw
          const ph = f.key === 'ph' ? phStatus(num) : null
          return (
            <div key={f.key} className="rounded-lg border border-cyan-100 bg-cyan-50/60 px-3 py-3">
              <div className="text-[11px] uppercase tracking-wide text-cyan-800/70 font-medium">{f.label}</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                {display}
                {f.unit ? <span className="text-xs font-normal text-slate-500 ml-1">{f.unit}</span> : null}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">{f.hint}</div>
              {ph && (
                <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full font-medium ${ph.cls}`}>
                  {ph.text}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
