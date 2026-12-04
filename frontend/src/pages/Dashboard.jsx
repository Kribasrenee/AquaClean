import { useEffect, useState } from 'react'
import { getHistory, getHealth } from '../api/client'

import {
  ref,
  onValue
} from 'firebase/database'

import { db } from '../firebase'

import { AlertPanel } from '../components/QualityStatusBanner'

import MetalRiskPanel from '../components/MetalRiskPanel'

import { IndexTrendChart } from '../components/FutureForecastChart'

import { analyzeMetals } from '../utils/metalInfo'


export default function Dashboard() {

  // ============================================================
  // EXISTING API DATA
  // ============================================================

  const [history, setHistory] = useState({
    predictions: [],
    stats: {}
  })

  const [health, setHealth] = useState(null)


  // ============================================================
  // HOURLY FIREBASE DATA
  // ============================================================

  const [hourlyData, setHourlyData] = useState(null)

  const [hourlyLoading, setHourlyLoading] = useState(true)


  // ============================================================
  // LOAD EXISTING API DATA
  // ============================================================

  useEffect(() => {

    getHealth()
      .then((r) => {
        setHealth(r.data)
      })
      .catch((err) => {
        console.error('Health API error:', err)
      })


    getHistory(20)
      .then((r) => {
        setHistory(r.data)
      })
      .catch((err) => {
        console.error('History API error:', err)
      })

  }, [])


  // ============================================================
  // FIREBASE HOURLY DATA
  // ============================================================

  useEffect(() => {

    const sensorRef = ref(
      db,
      'sensor_readings/node1'
    )


    const unsubscribe = onValue(
      sensorRef,

      (snapshot) => {

        try {

          const now = new Date()


          // ------------------------------------------------------
          // CURRENT HOUR
          // Example:
          // 11:00 AM -> 11:53 AM
          // ------------------------------------------------------

          const currentHourStart = new Date(now)

          currentHourStart.setMinutes(
            0,
            0,
            0
          )


          const startTime =
            currentHourStart.getTime()

          const endTime =
            now.getTime()


          const readings = []


          // ------------------------------------------------------
          // READ FIREBASE DATA
          // ------------------------------------------------------

          snapshot.forEach((child) => {

            const data = child.val()

            if (!data) {
              return
            }


            // ----------------------------------------------------
            // TIMESTAMP
            // ----------------------------------------------------

            let timestamp =
              Number(child.key)


            if (!Number.isFinite(timestamp)) {

              timestamp =
                Number(data.timestamp) ||
                Number(data.time) ||
                Number(data.createdAt)

            }


            // Firebase timestamp from ESP32 is in seconds.
            // Convert to milliseconds for JavaScript.

            if (
              Number.isFinite(timestamp) &&
              timestamp < 100000000000
            ) {

              timestamp =
                timestamp * 1000

            }


            // ----------------------------------------------------
            // CURRENT HOUR FILTER
            // ----------------------------------------------------

            if (
              !Number.isFinite(timestamp) ||
              timestamp < startTime ||
              timestamp >= endTime
            ) {

              return
            }


            // ----------------------------------------------------
            // SENSOR VALUES
            // ----------------------------------------------------

            const ph =
              Number(
                data.ph ??
                data.pH ??
                data.PH
              )


            const tds =
              Number(
                data.tds ??
                data.TDS ??
                data.tds_ppm
              )


            const temperature =
              Number(
                data.temp ??
                data.temperature ??
                data.Temperature ??
                0
              )


            // ----------------------------------------------------
            // VALID READING
            // ----------------------------------------------------

            if (
              Number.isFinite(ph) &&
              Number.isFinite(tds)
            ) {

              readings.push({

                ph,

                tds,

                temperature:
                  Number.isFinite(temperature)
                    ? temperature
                    : 0,

                timestamp

              })

            }

          })


          // ======================================================
          // NO READINGS
          // ======================================================

          if (readings.length === 0) {

            setHourlyData(null)

            setHourlyLoading(false)

            return

          }


          // ======================================================
          // CALCULATE HOURLY AVERAGES
          // ======================================================

          const averagePH =
            readings.reduce(
              (sum, item) =>
                sum + item.ph,
              0
            ) / readings.length


          const averageTDS =
            readings.reduce(
              (sum, item) =>
                sum + item.tds,
              0
            ) / readings.length


          const averageTemperature =
            readings.reduce(
              (sum, item) =>
                sum + item.temperature,
              0
            ) / readings.length


          // ======================================================
          // WATER QUALITY STATUS
          // ======================================================

          const phSafe =
            averagePH >= 6.5 &&
            averagePH <= 8.5


          const tdsSafe =
            averageTDS <= 500


          const isSafe =
            phSafe &&
            tdsSafe


          // ======================================================
          // SAVE HOURLY DATA
          // ======================================================

          setHourlyData({

            ph: averagePH,

            tds: averageTDS,

            temperature:
              averageTemperature,

            safe:
              isSafe,

            sampleCount:
              readings.length,

            updatedAt:
              now,

            updatedText:
              now.toLocaleString(
                'en-IN',
                {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                }
              )

          })


          setHourlyLoading(false)

        }

        catch (error) {

          console.error(
            'Hourly Firebase processing error:',
            error
          )

          setHourlyLoading(false)

        }

      },

      (error) => {

        console.error(
          'Firebase hourly data error:',
          error
        )

        setHourlyLoading(false)

      }

    )


    return () => {
      unsubscribe()
    }

  }, [])


  // ============================================================
  // EXISTING DASHBOARD DATA
  // ============================================================

  const stats =
    history.stats || {}


  const latest =
    history.predictions?.[0]


  const currentMetals =
    latest?.current_metals


  const futureMetals =
    latest?.predicted_metals


  const highMetals =
    currentMetals
      ? analyzeMetals(currentMetals)
          .filter((m) => m.exceedsWHO)
      : []


  // ============================================================
  // RENDER
  // ============================================================

  return (

    <main className="w-full">

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">


        {/* ======================================================
            HEADER
        ====================================================== */}

        <header className="rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-600 p-6 text-white shadow-lg">

          <div className="flex items-center justify-between gap-6">

            <div>

              <h1 className="text-2xl font-bold">
                Water Quality Overview
              </h1>

              <p className="text-sm text-teal-100 mt-1">
                Real-time overview of your water quality monitoring system
              </p>

            </div>


            {hourlyData && (

              <div className="hidden sm:block text-right">

                <p className="text-xs text-teal-100">
                  Last Updated
                </p>

                <p className="text-sm font-semibold">
                  {hourlyData.updatedText}
                </p>

              </div>

            )}

          </div>

        </header>



        {/* ======================================================
            HOURLY WATER QUALITY
        ====================================================== */}

        <section className="card">

          <div className="flex items-center justify-between mb-5">

            <div>

              <h2 className="text-lg font-semibold text-slate-800">
                Current Hour Water Quality
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Average readings collected during the current hour
              </p>

            </div>


            {hourlyData && (

              <span className="text-xs text-slate-400">
                {hourlyData.sampleCount} readings
              </span>

            )}

          </div>


          {/* ----------------------------------------------------
              LOADING
          ---------------------------------------------------- */}

          {hourlyLoading ? (

            <div className="py-10 text-center text-sm text-slate-400">

              Loading sensor data...

            </div>

          ) : !hourlyData ? (

            <div className="py-10 text-center">

              <p className="text-sm text-slate-500">
                No readings available for the current hour.
              </p>

              <p className="text-xs text-slate-400 mt-1">
                ESP32 readings will appear here automatically.
              </p>

            </div>

          ) : (

            <>

              {/* ------------------------------------------------
                  STATUS
              ------------------------------------------------ */}

              <div
                className={`rounded-xl border p-5 mb-5 ${
                  hourlyData.safe
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >

                <div className="flex items-center justify-between">

                  <div>

                    <p
                      className={`text-xs font-semibold ${
                        hourlyData.safe
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      CURRENT WATER QUALITY
                    </p>

                    <p
                      className={`text-3xl font-bold mt-1 ${
                        hourlyData.safe
                          ? 'text-green-700'
                          : 'text-red-700'
                      }`}
                    >
                      {hourlyData.safe
                        ? 'SAFE'
                        : 'UNSAFE'}
                    </p>

                  </div>


                  <div className="text-4xl">

                    {hourlyData.safe
                      ? '✓'
                      : '⚠'}

                  </div>

                </div>

              </div>


              {/* ------------------------------------------------
                  SENSOR CARDS
              ------------------------------------------------ */}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">


                {/* pH */}

                <div className="rounded-xl border border-slate-200 p-5">

                  <p className="text-xs font-medium text-slate-500">
                    Average pH
                  </p>

                  <p className="text-3xl font-bold text-slate-800 mt-2">
                    {hourlyData.ph.toFixed(2)}
                  </p>

                  <p
                    className={`text-xs mt-2 ${
                      hourlyData.ph >= 6.5 &&
                      hourlyData.ph <= 8.5
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {hourlyData.ph >= 6.5 &&
                    hourlyData.ph <= 8.5
                      ? 'Within safe range'
                      : 'Outside safe range'}
                  </p>

                </div>


                {/* TDS */}

                <div className="rounded-xl border border-slate-200 p-5">

                  <p className="text-xs font-medium text-slate-500">
                    Average TDS
                  </p>

                  <p className="text-3xl font-bold text-slate-800 mt-2">
                    {hourlyData.tds.toFixed(1)}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    ppm
                  </p>

                  <p
                    className={`text-xs mt-1 ${
                      hourlyData.tds <= 500
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {hourlyData.tds <= 500
                      ? 'Within safe limit'
                      : 'Above safe limit'}
                  </p>

                </div>


                {/* Temperature */}

                <div className="rounded-xl border border-slate-200 p-5">

                  <p className="text-xs font-medium text-slate-500">
                    Average Temperature
                  </p>

                  <p className="text-3xl font-bold text-slate-800 mt-2">
                    {hourlyData.temperature.toFixed(1)}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    °C
                  </p>

                </div>

              </div>


              {/* ------------------------------------------------
                  UPDATE INFO
              ------------------------------------------------ */}

              <div className="flex flex-wrap justify-between gap-2 mt-5 text-xs text-slate-400">

                <span>
                  Calculated from {hourlyData.sampleCount} sensor readings
                </span>

                <span>
                  Updated {hourlyData.updatedText}
                </span>

              </div>

            </>

          )}

        </section>



        {/* ======================================================
            FORECAST + ALERTS
        ====================================================== */}

        {latest && (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">


            {/* --------------------------------------------------
                FORECAST
            -------------------------------------------------- */}

            <div className="lg:col-span-2 card">

              <div className="mb-4">

                <h2 className="text-lg font-semibold text-slate-800">
                  Pollution Index Forecast
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  Current and predicted contamination levels
                </p>

              </div>


              {currentMetals &&
              futureMetals ? (

                <IndexTrendChart
                  current={currentMetals}
                  future={futureMetals}
                />

              ) : (

                <div className="py-10 text-center text-sm text-slate-400">
                  Forecast data is not available yet.
                </div>

              )}

            </div>



            {/* --------------------------------------------------
                ALERTS
            -------------------------------------------------- */}

            <div>

              <AlertPanel

                alert={
                  latest.alert || {
                    level: latest.alert_level,
                    message: latest.alert_message,
                    recommendations: []
                  }
                }

                currentStatus={
                  latest.current_quality_status ||
                  latest.quality_status
                }

                futureStatus={
                  latest.future_quality_status
                }

              />

            </div>

          </div>

        )}



        {/* ======================================================
            CONTAMINANTS
        ====================================================== */}

        {currentMetals && (

          <section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


              {/* Current */}

              <MetalRiskPanel
                metalsData={currentMetals}
                title="Current Metal Risk"
              />


              {/* Predicted */}

              {futureMetals && (

                <MetalRiskPanel
                  metalsData={futureMetals}
                  title="Predicted Metal Risk"
                />

              )}

            </div>

          </section>

        )}



        {/* ======================================================
            TOP CONTAMINANTS
        ====================================================== */}

        {highMetals.length > 0 && (

          <section className="card">

            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Top Contaminants
            </h2>


            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

              {highMetals
                .slice(0, 3)
                .map((m) => (

                  <div
                    key={m.symbol}
                    className="rounded-xl border border-red-200 bg-red-50 p-4"
                  >

                    <div className="flex items-center justify-between">

                      <span className="font-medium text-slate-800">
                        {m.name}
                      </span>

                      <span className="text-red-700 font-bold">
                        {m.timesAbove}×
                      </span>

                    </div>

                    <p className="text-xs text-red-600 mt-1">
                      Above recommended limit
                    </p>

                  </div>

                ))}

            </div>

          </section>

        )}



        {/* ======================================================
            NO TEST MESSAGE
        ====================================================== */}

        {!latest && (

          <div className="card text-center py-10">

            <p className="text-slate-500">
              No AI water analysis results available yet.
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Detailed test results will appear in Water Analysis.
            </p>

          </div>

        )}

      </div>

    </main>

  )
}