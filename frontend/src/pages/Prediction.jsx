import { useEffect, useState } from 'react'
import { predict, downloadReport, getHistory } from '../api/client'
import { DEFAULT_SAMPLE } from '../utils/constants'
import IndexCards from '../components/IndexCards'
import FutureForecastChart from '../components/FutureForecastChart'
import QualityStatusBanner, { AlertPanel } from '../components/QualityStatusBanner'
import MetalRiskPanel, { ContaminationExplainer } from '../components/MetalRiskPanel'
import SensorReadingsPanel, { SENSOR_FIELDS } from '../components/SensorReadingsPanel'

const HEAVY_METALS = [
  { key: 'lead', label: 'Lead (Pb)', highlight: true },
  { key: 'arsenic', label: 'Arsenic (As)', highlight: true },
  { key: 'cadmium', label: 'Cadmium (Cd)', highlight: true },
  { key: 'mercury', label: 'Mercury (Hg)', highlight: true },
  { key: 'chromium', label: 'Chromium (Cr)', highlight: true },
]

const OTHER_FIELDS = [
  { key: 'aluminium', label: 'Aluminium' },
  { key: 'ammonia', label: 'Ammonia' },
  { key: 'barium', label: 'Barium' },
  { key: 'chloramine', label: 'Chloramine' },
  { key: 'copper', label: 'Copper' },
  { key: 'flouride', label: 'Fluoride' },
  { key: 'bacteria', label: 'Bacteria' },
  { key: 'viruses', label: 'Viruses' },
  { key: 'nitrates', label: 'Nitrates' },
  { key: 'nitrites', label: 'Nitrites' },
  { key: 'perchlorate', label: 'Perchlorate' },
  { key: 'radium', label: 'Radium' },
  { key: 'selenium', label: 'Selenium' },
  { key: 'silver', label: 'Silver' },
  { key: 'uranium', label: 'Uranium' },
]

function pickSensors(source) {
  const out = {}

  SENSOR_FIELDS.forEach(({ key }) => {
    if (source[key] != null && source[key] !== '') {
      out[key] = source[key]
    }
  })

  return out
}

export default function Prediction() {

  // ==================================================
  // WATER ANALYSIS
  // ==================================================

  const [form, setForm] = useState(DEFAULT_SAMPLE)

  const [result, setResult] = useState(null)

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState('')

  const [showOther, setShowOther] = useState(false)

  const [lastSensors, setLastSensors] = useState(null)


  // ==================================================
  // RECENT TEST HISTORY
  // ==================================================

  const [history, setHistory] = useState({
    predictions: [],
    stats: {}
  })

  const [historyLoading, setHistoryLoading] = useState(true)

  const stats = history.stats || {}
  const latestSummary = history.predictions?.[0]
  const avgHpi = stats.avg_hpi != null ? Number(stats.avg_hpi).toFixed(1) : '—'


  // ==================================================
  // LOAD TEST HISTORY
  // ==================================================

  const loadHistory = async () => {

    try {

      setHistoryLoading(true)

      const { data } = await getHistory(20)

      setHistory(data)

    } catch (e) {

      console.error(
        'History loading error:',
        e
      )

    } finally {

      setHistoryLoading(false)

    }

  }


  // Load history when page opens
  useEffect(() => {

    loadHistory()

  }, [])


  // ==================================================
  // UPDATE FORM
  // ==================================================

  const update = (key, val) =>
    setForm((f) => ({
      ...f,
      [key]: val
    }))


  // ==================================================
  // RUN WATER ANALYSIS
  // ==================================================

  const runPredict = async () => {

    setLoading(true)

    setError('')

    try {

      // Sensor fields are sent with the payload for
      // UI/history display only.
      // Backend _parse_sample ignores them for ML
      // feature selection.

      const { data } =
        await predict(form)

      setResult(data)

      setLastSensors(
        pickSensors(form)
      )

      // Refresh history after a new analysis
      await loadHistory()

    } catch (e) {

      setError(
        e.response?.data?.error ||
        'Analysis failed'
      )

    } finally {

      setLoading(false)

    }

  }


  // ==================================================
  // DOWNLOAD REPORT
  // ==================================================

  const handleReport = async () => {

    try {

      const { data } =
        await downloadReport(form)

      const url =
        URL.createObjectURL(data)

      const a =
        document.createElement('a')

      a.href = url

      a.download =
        'water_quality_report.txt'

      a.click()

      URL.revokeObjectURL(url)

    } catch {

      setError(
        'Report download failed'
      )

    }

  }


  // ==================================================
  // UI
  // ==================================================

  return (

    <div className="p-6 max-w-7xl">


      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="mb-6">

        <h2 className="text-2xl font-bold text-slate-900">
          Water Sample Analysis
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Enter water parameters → AI calculates pollution indices → Predicts future contamination → Shows health risks
        </p>

      </header>

      <section className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm border-l-4 border-teal-500">
            <p className="text-xs text-slate-500">Total Tests</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-800">{stats.total ?? 0}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm border-l-4 border-red-500">
            <p className="text-xs text-slate-500">Critical Alerts</p>
            <p className="mt-2 text-3xl font-extrabold text-red-600">{stats.critical ?? 0}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm border-l-4 border-orange-500">
            <p className="text-xs text-slate-500">High Risk Sites</p>
            <p className="mt-2 text-3xl font-extrabold text-orange-600">{stats.high ?? 0}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm border-l-4 border-cyan-500">
            <p className="text-xs text-slate-500">Avg Predicted HPI</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-800">{avgHpi}</p>
          </div>
        </div>
      </section>

      {/* ==================================================
          ANALYSIS SECTION
      ================================================== */}

      <div className="grid grid-cols-5 gap-6">


        {/* ==================================================
            INPUT PANEL
        ================================================== */}

        <div className="col-span-2 space-y-4">

          <div className="card">

            <h3 className="font-semibold text-sm text-teal-800 mb-3">
              Sample Details
            </h3>


            <div className="grid grid-cols-2 gap-3 mb-4">

              <div>

                <label className="label">
                  Sample ID
                </label>

                <input
                  className="input"
                  value={form.sample_id}
                  onChange={(e) =>
                    update(
                      'sample_id',
                      e.target.value
                    )
                  }
                />

              </div>


              <div>

                <label className="label">
                  Future Trend Factor
                </label>

                <input
                  className="input"
                  type="number"
                  step="0.01"
                  value={form.trend_factor}
                  onChange={(e) =>
                    update(
                      'trend_factor',
                      parseFloat(
                        e.target.value
                      )
                    )
                  }
                />

              </div>

            </div>


            {/* ==================================================
                SENSOR READINGS
            ================================================== */}

            <h3 className="font-semibold text-sm text-cyan-800 mb-2">
              Sensor Readings
            </h3>

            <p className="text-[11px] text-slate-500 mb-2">
              Values your IoT sensors can measure
              (shown in results; not used as ML model features)
            </p>


            <div className="grid grid-cols-2 gap-3 mb-4">

              {SENSOR_FIELDS.map((f) => (

                <div key={f.key}>

                  <label className="label">

                    {f.label}
                    {f.unit
                      ? ` (${f.unit})`
                      : ''}

                  </label>

                  <input
                    className="input border-cyan-200 focus:ring-cyan-400"
                    type="number"
                    step="0.01"
                    value={
                      form[f.key] ?? ''
                    }
                    onChange={(e) =>
                      update(
                        f.key,
                        parseFloat(
                          e.target.value
                        )
                      )
                    }
                  />

                </div>

              ))}

            </div>


            {/* ==================================================
                HEAVY METALS
            ================================================== */}

            <h3 className="font-semibold text-sm text-red-800 mb-2">
              Heavy Metals (mg/L)
            </h3>


            <div className="grid grid-cols-2 gap-3">

              {HEAVY_METALS.map((f) => (

                <div key={f.key}>

                  <label className="label font-semibold text-red-700">
                    {f.label}
                  </label>

                  <input
                    className="input border-red-200 focus:ring-red-400"
                    type="number"
                    step="0.001"
                    value={form[f.key]}
                    onChange={(e) =>
                      update(
                        f.key,
                        parseFloat(
                          e.target.value
                        )
                      )
                    }
                  />

                </div>

              ))}

            </div>


            {/* ==================================================
                OTHER PARAMETERS
            ================================================== */}

            <button
              type="button"
              className="text-xs text-teal-600 mt-3 hover:underline"
              onClick={() =>
                setShowOther(!showOther)
              }
            >

              {showOther
                ? 'Hide'
                : 'Show'} other water parameters ({OTHER_FIELDS.length})

            </button>


            {showOther && (

              <div className="grid grid-cols-2 gap-3 mt-3 max-h-60 overflow-y-auto">

                {OTHER_FIELDS.map((f) => (

                  <div key={f.key}>

                    <label className="label">
                      {f.label}
                    </label>

                    <input
                      className="input"
                      type="number"
                      step="0.001"
                      value={form[f.key]}
                      onChange={(e) =>
                        update(
                          f.key,
                          parseFloat(
                            e.target.value
                          )
                        )
                      }
                    />

                  </div>

                ))}

              </div>

            )}


            {/* ==================================================
                BUTTONS
            ================================================== */}

            <div className="flex gap-3 mt-5">

              <button
                className="btn-primary flex-1"
                onClick={runPredict}
                disabled={loading}
              >

                {loading
                  ? 'Analysing...'
                  : 'Analyse Water Quality'}

              </button>


              <button
                className="btn-secondary"
                onClick={handleReport}
                disabled={!result}
              >
                Report
              </button>

            </div>


            {error && (

              <p className="text-red-600 text-sm mt-2">
                {error}
              </p>

            )}

          </div>

        </div>


        {/* ==================================================
            RESULTS PANEL
        ================================================== */}

        <div className="col-span-3 space-y-4">

          {result ? (

            <>

              <QualityStatusBanner
                currentStatus={
                  result.current_quality_status ||
                  result.quality_status
                }

                futureStatus={
                  result.future_quality_status ||
                  'Safe'
                }

                alert={result.alert}
              />


              <SensorReadingsPanel
                sensors={
                  result.sensors ||
                  lastSensors
                }
                title="Sensor Water Quality Details"
              />


              <div className="card">

                <IndexCards
                  current={
                    result.current_metals
                  }
                  future={
                    result.predicted_metals
                  }
                  title="Pollution Index Score"
                />

              </div>


              <ContaminationExplainer
                metalsData={
                  result.current_metals
                }

                currentStatus={
                  result.current_quality_status ||
                  result.quality_status
                }

                futureMetalsData={
                  result.predicted_metals
                }

                futureStatus={
                  result.future_quality_status
                }
              />


              <AlertPanel
                alert={result.alert}

                currentStatus={
                  result.current_quality_status ||
                  result.quality_status
                }

                futureStatus={
                  result.future_quality_status
                }
              />


              <div className="grid grid-cols-2 gap-4">

                <MetalRiskPanel
                  metalsData={
                    result.current_metals
                  }
                  title="Current Metal Risk"
                />

                <MetalRiskPanel
                  metalsData={
                    result.predicted_metals
                  }
                  title="Predicted Future Risk"
                />

              </div>


              <div className="card">

                <FutureForecastChart
                  current={
                    result.current_metals
                  }
                  future={
                    result.predicted_metals
                  }
                />

              </div>


              {result.hybrid_weights && (

                <div className="card">

                  <h3 className="text-sm font-semibold mb-2">
                    AI Model Ensemble Weights
                  </h3>

                  <div className="flex flex-wrap gap-2">

                    {Object.entries(
                      result.hybrid_weights
                    ).map(([k, v]) => (

                      <div
                        key={k}
                        className="bg-teal-50 border border-teal-200 rounded-lg px-3 py-2 text-xs"
                      >

                        <span className="font-medium text-teal-800">
                          {k.replace(
                            /_/g,
                            ' '
                          )}
                        </span>

                        <span className="ml-2 text-teal-600 font-bold">
                          {(v * 100).toFixed(1)}%
                        </span>

                      </div>

                    ))}

                  </div>

                </div>

              )}

            </>

          ) : (

            <div className="card text-center py-20">

              <p className="text-slate-500 font-medium">
                Enter water sample data and click Analyse Water Quality
              </p>

              <p className="text-xs text-slate-400 mt-2">
                You&apos;ll see sensor readings, which metals are dangerous, why water is unsafe, and future contamination predictions
              </p>

            </div>

          )}

        </div>

      </div>


      {/* ==================================================
          RECENT TEST HISTORY
      ================================================== */}

      <div className="card mt-6">

        <div className="flex items-center justify-between mb-4">

          <div>

            <h3 className="font-semibold text-lg">
              Recent Test History
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Previous water quality analyses
            </p>

          </div>


          <button
            type="button"
            onClick={loadHistory}
            className="text-xs text-teal-600 hover:underline"
            disabled={historyLoading}
          >
            {historyLoading
              ? 'Refreshing...'
              : 'Refresh'}
          </button>

        </div>


        {/* ==================================================
            HISTORY LOADING
        ================================================== */}

        {historyLoading ? (

          <div className="text-center py-8 text-slate-400">
            Loading test history...
          </div>

        ) : (history.predictions || []).length === 0 ? (

          <div className="text-center py-8">

            <p className="text-slate-500">
              No water tests yet.
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Your analysed samples will appear here.
            </p>

          </div>

        ) : (

          /* ==================================================
             HISTORY TABLE
          ================================================== */

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead>

                <tr className="text-left text-xs text-slate-500 border-b">

                  <th className="pb-2">
                    Time
                  </th>

                  <th className="pb-2">
                    Sample
                  </th>

                  <th className="pb-2">
                    HPI (now → future)
                  </th>

                  <th className="pb-2">
                    Status
                  </th>

                  <th className="pb-2">
                    Alert
                  </th>

                </tr>

              </thead>


              <tbody>

                {(history.predictions || []).map(
                  (r, i) => (

                    <tr
                      key={i}
                      className="border-b border-slate-100 hover:bg-slate-50 transition"
                    >

                      <td className="py-2.5">
                        {r.timestamp?.slice(0, 16)}
                      </td>


                      <td className="font-medium">
                        {r.sample_id}
                      </td>


                      <td>

                        <span className="text-slate-600">
                          {r.hpi_current}
                        </span>

                        <span className="mx-1 text-slate-300">
                          →
                        </span>

                        <span
                          className={
                            r.hpi_future >
                            r.hpi_current
                              ? 'text-red-600 font-medium'
                              : 'text-emerald-600 font-medium'
                          }
                        >
                          {r.hpi_future}
                        </span>

                      </td>


                      <td>

                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            r.quality_status === 'Unsafe'
                              ? 'bg-red-100 text-red-800'
                              : r.quality_status === 'Contaminated'
                              ? 'bg-orange-100 text-orange-800'
                              : r.quality_status === 'Moderate'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >

                          {r.quality_status}

                        </span>

                      </td>


                      <td>

                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            r.alert_level === 'CRITICAL'
                              ? 'bg-red-100 text-red-800'
                              : r.alert_level === 'HIGH'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >

                          {r.alert_level}

                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  )
}