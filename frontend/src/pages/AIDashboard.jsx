import { useEffect, useMemo, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts'

import { ref, onValue } from 'firebase/database'
import { db } from '../firebase'

export default function AIDashboard() {

  // =========================================================
  // STATE
  // =========================================================

  const [readings, setReadings] = useState([])
  const [loading, setLoading] = useState(true)
  const [firebaseError, setFirebaseError] = useState('')

  // =========================================================
  // FIREBASE - SAME SOURCE AS LIVE SENSOR
  // =========================================================

  useEffect(() => {

    const sensorRef = ref(
      db,
      'sensor_readings/node1'
    )

    const unsubscribe = onValue(
      sensorRef,

      (snapshot) => {

        try {

          const data = snapshot.val()

          if (!data) {
            setReadings([])
            setLoading(false)
            return
          }

          const parsed = Object.entries(data)
            .map(([key, value]) => {

              const item = value || {}

              let timestamp =
                item.timestamp ??
                item.time ??
                item.createdAt ??
                key

              /*
               * Handle numeric timestamp
               */
              if (
                typeof timestamp === 'string' &&
                !isNaN(Number(timestamp))
              ) {
                timestamp = Number(timestamp)
              }

              /*
               * Handle Firebase timestamp object
               */
              if (
                typeof timestamp === 'object' &&
                timestamp?.seconds
              ) {
                timestamp =
                  timestamp.seconds * 1000
              }

              const numericTimestamp =
                Number(timestamp)

              return {
                id: key,

                timestamp:
                  numericTimestamp > 0
                    ? numericTimestamp
                    : Date.now(),

                ph: Number(
                  item.ph ??
                  item.pH ??
                  0
                ),

                tds: Number(
                  item.tds ??
                  item.TDS ??
                  0
                ),

                temp: Number(
                  item.temp ??
                  item.temperature ??
                  item.Temp ??
                  0
                )
              }

            })

            .filter((item) => {

              return (
                item.ph > 0 &&
                item.tds >= 0 &&
                item.timestamp > 0
              )

            })

            .sort(
              (a, b) =>
                a.timestamp - b.timestamp
            )

          setReadings(parsed)
          setFirebaseError('')
          setLoading(false)

        } catch (error) {

          console.error(
            'Firebase data processing error:',
            error
          )

          setFirebaseError(
            'Unable to process sensor data.'
          )

          setLoading(false)
        }
      },

      (error) => {

        console.error(
          'Firebase error:',
          error
        )

        setFirebaseError(
          'Unable to connect to Firebase.'
        )

        setLoading(false)
      }
    )

    return () => unsubscribe()

  }, [])

  // =========================================================
  // LATEST READING
  // =========================================================

  const latest = useMemo(() => {

    if (!readings.length) {
      return null
    }

    return readings[
      readings.length - 1
    ]

  }, [readings])

  // =========================================================
  // PREVIOUS READING
  // =========================================================

  const previous = useMemo(() => {

    if (readings.length < 2) {
      return latest
    }

    return readings[
      readings.length - 2
    ]

  }, [readings, latest])

  // =========================================================
  // SAFE LIMITS
  // =========================================================

  const PH_MIN = 6.5
  const PH_MAX = 8.5

  const TDS_MAX = 500

  const TEMP_MIN = 20
  const TEMP_MAX = 35

  // =========================================================
  // CURRENT SENSOR STATUS
  // =========================================================

  const phSafe =
    latest &&
    latest.ph >= PH_MIN &&
    latest.ph <= PH_MAX

  const tdsSafe =
    latest &&
    latest.tds <= TDS_MAX

  const tempSafe =
    latest &&
    latest.temp >= TEMP_MIN &&
    latest.temp <= TEMP_MAX

  // =========================================================
  // CHANGES
  // =========================================================

  const phChange =
    latest && previous
      ? latest.ph - previous.ph
      : 0

  const tdsChange =
    latest && previous
      ? latest.tds - previous.tds
      : 0

  const tempChange =
    latest && previous
      ? latest.temp - previous.temp
      : 0

  // =========================================================
  // TREND
  // =========================================================

  const phTrend =
    Math.abs(phChange) < 0.03
      ? 'Stable'
      : phChange > 0
        ? 'Increasing'
        : 'Decreasing'

  const tdsTrend =
    Math.abs(tdsChange) < 5
      ? 'Stable'
      : tdsChange > 0
        ? 'Increasing'
        : 'Decreasing'

  const tempTrend =
    Math.abs(tempChange) < 0.2
      ? 'Stable'
      : tempChange > 0
        ? 'Increasing'
        : 'Decreasing'

  // =========================================================
  // ANOMALY DETECTION
  // =========================================================

  const tdsAnomaly =
    Math.abs(tdsChange) > 80

  const phAnomaly =
    Math.abs(phChange) > 0.5

  const tempAnomaly =
    Math.abs(tempChange) > 3

  const anomalyDetected =
    tdsAnomaly ||
    phAnomaly ||
    tempAnomaly

  // =========================================================
  // RISK SCORE
  // =========================================================

  const riskScore = useMemo(() => {

    if (!latest) {
      return 0
    }

    let score = 0

    // -------------------------
    // pH
    // -------------------------

    if (
      latest.ph < 6.0 ||
      latest.ph > 9.0
    ) {

      score += 40

    } else if (!phSafe) {

      score += 25

    } else if (
      latest.ph < 6.8 ||
      latest.ph > 8.2
    ) {

      score += 8
    }

    // -------------------------
    // TDS
    // -------------------------

    if (latest.tds > 600) {

      score += 40

    } else if (latest.tds > 500) {

      score += 30

    } else if (latest.tds > 400) {

      score += 12
    }

    // -------------------------
    // Temperature
    // -------------------------

    if (!tempSafe) {
      score += 10
    }

    // -------------------------
    // Anomalies
    // -------------------------

    if (tdsAnomaly) {
      score += 10
    }

    if (phAnomaly) {
      score += 8
    }

    if (tempAnomaly) {
      score += 5
    }

    return Math.min(
      100,
      Math.round(score)
    )

  }, [
    latest,
    phSafe,
    tempSafe,
    tdsAnomaly,
    phAnomaly,
    tempAnomaly
  ])

  // =========================================================
  // WATER STATUS
  // =========================================================

  const safetyStatus =
    !latest
      ? 'WAITING'
      : riskScore < 30
        ? 'SAFE'
        : riskScore < 60
          ? 'WARNING'
          : 'UNSAFE'

  // =========================================================
  // AI CONFIDENCE
  // =========================================================

  const confidence =
    latest
      ? Math.max(
          70,
          Math.min(
            99,
            100 -
              riskScore * 0.35
          )
        ).toFixed(1)
      : '0.0'

  // =========================================================
  // AI INSIGHT
  // =========================================================

  const aiInsight = useMemo(() => {

    if (!latest) {

      return 'Waiting for live sensor readings from the ESP32.'

    }

    if (tdsAnomaly) {

      return (
        'A significant TDS change has been detected ' +
        'compared with the previous reading. ' +
        'The system recommends closely monitoring ' +
        'the water source and upcoming readings.'
      )

    }

    if (phAnomaly) {

      return (
        'A noticeable pH change has been detected. ' +
        'Continue monitoring upcoming readings to ' +
        'determine whether this is a temporary change ' +
        'or a developing trend.'
      )

    }

    if (!phSafe) {

      return (
        `The current pH is ${latest.ph.toFixed(2)}, ` +
        `which is outside the configured safe range ` +
        `of ${PH_MIN}–${PH_MAX}.`
      )

    }

    if (!tdsSafe) {

      return (
        `The current TDS level is ` +
        `${latest.tds.toFixed(1)} ppm, which is above ` +
        `the configured limit of ${TDS_MAX} ppm.`
      )

    }

    if (!tempSafe) {

      return (
        `The current temperature is ` +
        `${latest.temp.toFixed(1)}°C, which is outside ` +
        `the configured monitoring range.`
      )

    }

    if (tdsTrend === 'Increasing') {

      return (
        'Water quality is currently within the safe ' +
        'range, but TDS is showing an upward trend. ' +
        'Continue monitoring for further increases.'
      )

    }

    if (phTrend === 'Decreasing') {

      return (
        'Current water quality is safe, but pH is ' +
        'showing a downward trend. Monitor the next ' +
        'few readings.'
      )

    }

    return (
      'Current sensor readings are within the ' +
      'configured safe ranges. No significant ' +
      'abnormal pattern has been detected.'
    )

  }, [
    latest,
    tdsAnomaly,
    phAnomaly,
    phSafe,
    tdsSafe,
    tempSafe,
    tdsTrend,
    phTrend
  ])

  // =========================================================
  // RECOMMENDATION
  // =========================================================

  const recommendation = useMemo(() => {

    if (!latest) {

      return 'Waiting for live sensor data.'

    }

    if (safetyStatus === 'UNSAFE') {

      return (
        'Immediate inspection of the water source ' +
        'and sensor readings is recommended.'
      )

    }

    if (anomalyDetected) {

      return (
        'Continue monitoring the next readings and ' +
        'inspect the sensor or water source if the ' +
        'abnormal trend continues.'
      )

    }

    if (safetyStatus === 'WARNING') {

      return (
        'Monitor the water quality closely and check ' +
        'the affected parameter.'
      )

    }

    return (
      'No immediate action is required. Continue ' +
      'regular water-quality monitoring.'
    )

  }, [
    latest,
    safetyStatus,
    anomalyDetected
  ])

  // =========================================================
  // CHART DATA
  // =========================================================

  const chartData = useMemo(() => {

    return readings
      .slice(-30)
      .map((item) => {

        const date =
          new Date(item.timestamp)

        return {

          time:
            date.toLocaleTimeString(
              [],
              {
                hour: '2-digit',
                minute: '2-digit'
              }
            ),

          ph:
            Number(
              item.ph.toFixed(2)
            ),

          tds:
            Number(
              item.tds.toFixed(1)
            ),

          temp:
            Number(
              item.temp.toFixed(1)
            )
        }

      })

  }, [readings])

  // =========================================================
  // SHORT TERM PREDICTION
  // =========================================================

  const predictedPH =
    latest
      ? Math.max(
          0,
          latest.ph +
            phChange * 3
        )
      : 0

  const predictedTDS =
    latest
      ? Math.max(
          0,
          latest.tds +
            tdsChange * 3
        )
      : 0

  // =========================================================
  // LAST UPDATED
  // =========================================================

  const lastUpdated =
    latest
      ? new Date(
          latest.timestamp
        ).toLocaleTimeString(
          [],
          {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }
        )
      : '--'

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (

      <div className="min-h-screen bg-slate-50 p-6">

        <div className="flex min-h-[500px] items-center justify-center">

          <div className="text-center">

            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />

            <p className="text-sm font-medium text-slate-600">
              Connecting to live water sensors...
            </p>

          </div>

        </div>

      </div>

    )
  }

  // =========================================================
  // MAIN UI
  // =========================================================

  return (

    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

        <div>

          <div className="mb-2 flex flex-wrap items-center gap-2">

            <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-cyan-700">
              AI Powered
            </span>

            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">

              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />

              LIVE SENSOR DATA

            </span>

          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            AI Water Intelligence
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Intelligent analysis of live campus water-quality readings
          </p>

        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">

          <p className="text-xs font-medium text-slate-400">
            LAST SENSOR UPDATE
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-800">
            {lastUpdated}
          </p>

        </div>

      </div>

      {/* =====================================================
          FIREBASE ERROR
      ====================================================== */}

      {firebaseError && (

        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {firebaseError}
        </div>

      )}

      {/* =====================================================
          NO DATA
      ====================================================== */}

      {!latest && (

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">

          <h2 className="font-bold text-amber-800">
            Waiting for live sensor data
          </h2>

          <p className="mt-2 text-sm text-amber-700">
            The AI Dashboard is connected to Firebase,
            but no valid readings are currently available
            from Node 01.
          </p>

        </div>

      )}

      {/* =====================================================
          TOP CARDS
      ====================================================== */}

      {latest && (

        <>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

            {/* WATER STATUS */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                AI Water Status
              </p>

              <div className="mt-4 flex items-center gap-3">

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${
                    safetyStatus === 'SAFE'
                      ? 'bg-emerald-100'
                      : safetyStatus === 'WARNING'
                        ? 'bg-amber-100'
                        : 'bg-red-100'
                  }`}
                >
                  {safetyStatus === 'SAFE'
                    ? '✓'
                    : safetyStatus === 'WARNING'
                      ? '!'
                      : '×'}
                </div>

                <div>

                  <p
                    className={`text-2xl font-bold ${
                      safetyStatus === 'SAFE'
                        ? 'text-emerald-600'
                        : safetyStatus === 'WARNING'
                          ? 'text-amber-600'
                          : 'text-red-600'
                    }`}
                  >
                    {safetyStatus}
                  </p>

                  <p className="text-xs text-slate-400">
                    Current AI assessment
                  </p>

                </div>

              </div>

            </div>

            {/* RISK */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                AI Risk Score
              </p>

              <div className="mt-3 flex items-end gap-2">

                <span className="text-4xl font-bold text-slate-900">
                  {riskScore}
                </span>

                <span className="mb-1 text-sm text-slate-400">
                  / 100
                </span>

              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">

                <div
                  className={`h-full rounded-full ${
                    riskScore < 30
                      ? 'bg-emerald-500'
                      : riskScore < 60
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                  }`}
                  style={{
                    width: `${riskScore}%`
                  }}
                />

              </div>

              <p className="mt-2 text-xs text-slate-400">
                Lower score = lower risk
              </p>

            </div>

            {/* CONFIDENCE */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                AI Confidence
              </p>

              <div className="mt-3">

                <span className="text-4xl font-bold text-slate-900">
                  {confidence}%
                </span>

              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full bg-cyan-500"
                  style={{
                    width: `${confidence}%`
                  }}
                />

              </div>

              <p className="mt-2 text-xs text-slate-400">
                Based on current sensor conditions
              </p>

            </div>

            {/* ANOMALY */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Anomaly Detection
              </p>

              <div className="mt-4 flex items-center gap-3">

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${
                    anomalyDetected
                      ? 'bg-amber-100'
                      : 'bg-emerald-100'
                  }`}
                >
                  {anomalyDetected
                    ? '⚠'
                    : '✓'}
                </div>

                <div>

                  <p
                    className={`text-lg font-bold ${
                      anomalyDetected
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {anomalyDetected
                      ? 'Detected'
                      : 'Normal'}
                  </p>

                  <p className="text-xs text-slate-400">
                    Live pattern analysis
                  </p>

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              CURRENT SENSOR READINGS
          ================================================== */}

          <div className="mt-6">

            <div className="mb-3">

              <h2 className="text-lg font-bold text-slate-900">
                Current Sensor Analysis
              </h2>

              <p className="text-sm text-slate-500">
                Values below are directly from the live ESP32 sensor node
              </p>

            </div>

            <div className="grid gap-4 md:grid-cols-3">

              {/* PH */}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <div className="flex items-start justify-between">

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      pH Level
                    </p>

                    <p className="mt-2 text-4xl font-bold text-slate-900">
                      {latest.ph.toFixed(2)}
                    </p>

                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      phSafe
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {phSafe
                      ? 'NORMAL'
                      : 'CHECK'}
                  </span>

                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                  <span className="text-xs text-slate-400">
                    Safe: 6.5 – 8.5
                  </span>

                  <span
                    className={`text-xs font-semibold ${
                      phTrend === 'Stable'
                        ? 'text-slate-500'
                        : phTrend === 'Increasing'
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                    }`}
                  >
                    {phTrend}
                  </span>

                </div>

              </div>

              {/* TDS */}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <div className="flex items-start justify-between">

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      TDS
                    </p>

                    <p className="mt-2 text-4xl font-bold text-slate-900">

                      {latest.tds.toFixed(1)}

                      <span className="ml-1 text-sm font-medium text-slate-400">
                        ppm
                      </span>

                    </p>

                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      tdsSafe
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {tdsSafe
                      ? 'NORMAL'
                      : 'HIGH'}
                  </span>

                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                  <span className="text-xs text-slate-400">
                    Limit: 500 ppm
                  </span>

                  <span
                    className={`text-xs font-semibold ${
                      tdsTrend === 'Stable'
                        ? 'text-slate-500'
                        : tdsTrend === 'Increasing'
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                    }`}
                  >
                    {tdsTrend}
                  </span>

                </div>

              </div>

              {/* TEMPERATURE */}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <div className="flex items-start justify-between">

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Temperature
                    </p>

                    <p className="mt-2 text-4xl font-bold text-slate-900">

                      {latest.temp.toFixed(1)}

                      <span className="ml-1 text-sm font-medium text-slate-400">
                        °C
                      </span>

                    </p>

                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      tempSafe
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {tempSafe
                      ? 'NORMAL'
                      : 'CHECK'}
                  </span>

                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                  <span className="text-xs text-slate-400">
                    Monitoring: 20 – 35°C
                  </span>

                  <span
                    className={`text-xs font-semibold ${
                      tempTrend === 'Stable'
                        ? 'text-slate-500'
                        : tempTrend === 'Increasing'
                          ? 'text-amber-600'
                          : 'text-cyan-600'
                    }`}
                  >
                    {tempTrend}
                  </span>

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              CHART + AI INSIGHT
          ================================================== */}

          <div className="mt-6 grid gap-6 xl:grid-cols-3">

            {/* CHART */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">

              <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">

                <div>

                  <h2 className="text-lg font-bold text-slate-900">
                    Live Water Quality Trend
                  </h2>

                  <p className="text-sm text-slate-500">
                    Latest Firebase sensor readings
                  </p>

                </div>

                <div className="flex gap-4 text-xs font-medium">

                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-cyan-500" />
                    pH
                  </span>

                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    TDS
                  </span>

                </div>

              </div>

              <div className="h-[330px]">

                {chartData.length > 0 ? (

                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >

                    <LineChart data={chartData}>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e2e8f0"
                      />

                      <XAxis
                        dataKey="time"
                        tick={{
                          fontSize: 11,
                          fill: '#64748b'
                        }}
                      />

                      <YAxis
                        yAxisId="left"
                        domain={[5, 9]}
                        tick={{
                          fontSize: 11,
                          fill: '#64748b'
                        }}
                      />

                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tick={{
                          fontSize: 11,
                          fill: '#64748b'
                        }}
                      />

                      <Tooltip />

                      <ReferenceLine
                        y={6.5}
                        yAxisId="left"
                        stroke="#f59e0b"
                        strokeDasharray="5 5"
                      />

                      <ReferenceLine
                        y={8.5}
                        yAxisId="left"
                        stroke="#f59e0b"
                        strokeDasharray="5 5"
                      />

                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="ph"
                        stroke="#06b6d4"
                        strokeWidth={3}
                        dot={false}
                        activeDot={{
                          r: 5
                        }}
                      />

                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="tds"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{
                          r: 5
                        }}
                      />

                    </LineChart>

                  </ResponsiveContainer>

                ) : (

                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Waiting for sensor history...
                  </div>

                )}

              </div>

            </div>

            {/* AI INSIGHT */}

            <div className="rounded-2xl border border-cyan-100 bg-gradient-to-br from-cyan-50 to-white p-6 shadow-sm">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-600 text-xl text-white">
                  ✦
                </div>

                <div>

                  <h2 className="font-bold text-slate-900">
                    AI Insight
                  </h2>

                  <p className="text-xs text-slate-500">
                    Based on live readings
                  </p>

                </div>

              </div>

              <div className="mt-6">

                <p className="text-sm leading-7 text-slate-700">
                  {aiInsight}
                </p>

              </div>

              <div className="mt-6 rounded-xl border border-cyan-100 bg-white p-4">

                <p className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                  Recommendation
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {recommendation}
                </p>

              </div>

            </div>

          </div>

          {/* =================================================
              PREDICTION + FACTORS
          ================================================== */}

          <div className="mt-6 grid gap-6 lg:grid-cols-2">

            {/* PREDICTION */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5">

                <h2 className="text-lg font-bold text-slate-900">
                  Short-Term Prediction
                </h2>

                <p className="text-sm text-slate-500">
                  Based on the latest live sensor trend
                </p>

              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                {/* PREDICTED PH */}

                <div className="rounded-xl bg-slate-50 p-5">

                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Predicted pH
                  </p>

                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {predictedPH.toFixed(2)}
                  </p>

                  <p
                    className={`mt-2 text-xs font-semibold ${
                      predictedPH >= 6.5 &&
                      predictedPH <= 8.5
                        ? 'text-emerald-600'
                        : 'text-red-600'
                    }`}
                  >
                    {predictedPH >= 6.5 &&
                    predictedPH <= 8.5
                      ? 'Expected within safe range'
                      : 'Potential risk'}
                  </p>

                </div>

                {/* PREDICTED TDS */}

                <div className="rounded-xl bg-slate-50 p-5">

                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Predicted TDS
                  </p>

                  <p className="mt-2 text-3xl font-bold text-slate-900">

                    {predictedTDS.toFixed(1)}

                    <span className="ml-1 text-sm font-medium text-slate-400">
                      ppm
                    </span>

                  </p>

                  <p
                    className={`mt-2 text-xs font-semibold ${
                      predictedTDS <= 500
                        ? 'text-emerald-600'
                        : 'text-red-600'
                    }`}
                  >
                    {predictedTDS <= 500
                      ? 'Expected within limit'
                      : 'Potential high TDS'}
                  </p>

                </div>

              </div>

              <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">

                <p className="text-xs leading-5 text-slate-500">

                  Prediction currently uses the recent
                  sensor trend. Once enough historical
                  readings are collected, this section
                  can be connected to your trained ML model.

                </p>

              </div>

            </div>

            {/* AI FACTORS */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5">

                <h2 className="text-lg font-bold text-slate-900">
                  AI Decision Factors
                </h2>

                <p className="text-sm text-slate-500">
                  Parameters influencing the current assessment
                </p>

              </div>

              <div className="space-y-5">

                {/* PH */}

                <div>

                  <div className="mb-2 flex justify-between text-sm">

                    <span className="font-medium text-slate-700">
                      pH condition
                    </span>

                    <span className="font-bold text-slate-900">
                      {phSafe
                        ? 'Normal'
                        : 'Risk'}
                    </span>

                  </div>

                  <div className="h-2 rounded-full bg-slate-100">

                    <div
                      className="h-full rounded-full bg-cyan-500"
                      style={{
                        width: phSafe
                          ? '42%'
                          : '75%'
                      }}
                    />

                  </div>

                </div>

                {/* TDS */}

                <div>

                  <div className="mb-2 flex justify-between text-sm">

                    <span className="font-medium text-slate-700">
                      TDS condition
                    </span>

                    <span className="font-bold text-slate-900">
                      {tdsSafe
                        ? 'Normal'
                        : 'Risk'}
                    </span>

                  </div>

                  <div className="h-2 rounded-full bg-slate-100">

                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{
                        width: tdsSafe
                          ? '27%'
                          : '80%'
                      }}
                    />

                  </div>

                </div>

                {/* TEMPERATURE */}

                <div>

                  <div className="mb-2 flex justify-between text-sm">

                    <span className="font-medium text-slate-700">
                      Temperature
                    </span>

                    <span className="font-bold text-slate-900">
                      {tempSafe
                        ? 'Normal'
                        : 'Risk'}
                    </span>

                  </div>

                  <div className="h-2 rounded-full bg-slate-100">

                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{
                        width: tempSafe
                          ? '14%'
                          : '60%'
                      }}
                    />

                  </div>

                </div>

                {/* TREND */}

                <div>

                  <div className="mb-2 flex justify-between text-sm">

                    <span className="font-medium text-slate-700">
                      Recent trend
                    </span>

                    <span className="font-bold text-slate-900">
                      {anomalyDetected
                        ? 'Attention'
                        : 'Stable'}
                    </span>

                  </div>

                  <div className="h-2 rounded-full bg-slate-100">

                    <div
                      className={`h-full rounded-full ${
                        anomalyDetected
                          ? 'bg-red-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{
                        width:
                          anomalyDetected
                            ? '70%'
                            : '17%'
                      }}
                    />

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              EARLY WARNINGS
          ================================================== */}

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-5">

              <h2 className="text-lg font-bold text-slate-900">
                AI Early Warnings
              </h2>

              <p className="text-sm text-slate-500">
                Automatically detected conditions
              </p>

            </div>

            <div className="space-y-3">

              {/* TDS WARNING */}

              {tdsAnomaly && (

                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">

                  <div className="text-lg">
                    ⚠️
                  </div>

                  <div>

                    <p className="text-sm font-bold text-amber-800">
                      Significant TDS change detected
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-700">

                      TDS changed by{' '}

                      {Math.abs(
                        tdsChange
                      ).toFixed(1)}

                      {' '}ppm compared with the previous reading.

                    </p>

                  </div>

                </div>

              )}

              {/* PH WARNING */}

              {phAnomaly && (

                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">

                  <div className="text-lg">
                    ⚠️
                  </div>

                  <div>

                    <p className="text-sm font-bold text-amber-800">
                      Sudden pH change detected
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-700">
                      The pH value changed significantly
                      from the previous reading.
                    </p>

                  </div>

                </div>

              )}

              {/* PH OUT OF RANGE */}

              {!phSafe && (

                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                  <div className="text-lg">
                    🔴
                  </div>

                  <div>

                    <p className="text-sm font-bold text-red-800">
                      pH outside safe range
                    </p>

                    <p className="mt-1 text-xs leading-5 text-red-700">

                      Current pH is{' '}

                      {latest.ph.toFixed(2)}

                      . Expected range is 6.5–8.5.

                    </p>

                  </div>

                </div>

              )}

              {/* TDS OUT OF RANGE */}

              {!tdsSafe && (

                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                  <div className="text-lg">
                    🔴
                  </div>

                  <div>

                    <p className="text-sm font-bold text-red-800">
                      TDS above configured limit
                    </p>

                    <p className="mt-1 text-xs leading-5 text-red-700">

                      Current TDS is{' '}

                      {latest.tds.toFixed(1)}

                      {' '}ppm. Configured limit is 500 ppm.

                    </p>

                  </div>

                </div>

              )}

              {/* EVERYTHING NORMAL */}

              {!anomalyDetected &&
              phSafe &&
              tdsSafe &&
              tempSafe && (

                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                  <div className="text-lg">
                    ✓
                  </div>

                  <div>

                    <p className="text-sm font-bold text-emerald-800">
                      No significant warnings
                    </p>

                    <p className="mt-1 text-xs leading-5 text-emerald-700">
                      Current live sensor readings are
                      stable and within the configured
                      monitoring ranges.
                    </p>

                  </div>

                </div>

              )}

            </div>

          </div>

          {/* =================================================
              LIVE CONNECTION STATUS
          ================================================== */}

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div>

                <p className="text-sm font-semibold text-slate-800">
                  Node 01
                </p>

                <p className="text-xs text-slate-400">
                  Firebase: sensor_readings/node1
                </p>

              </div>

              <div className="flex items-center gap-2">

                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />

                <span className="text-xs font-semibold text-emerald-600">
                  LIVE
                </span>

              </div>

            </div>

          </div>

        </>

      )}

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <div className="mt-6 pb-4">

        <div className="flex flex-col justify-between gap-2 text-xs text-slate-400 sm:flex-row">

          <span>
            AQUACLEAN • AI Water Intelligence
          </span>

          <span>
            ESP32 • Firebase • AI Analysis
          </span>

        </div>

      </div>

    </div>

  )
}