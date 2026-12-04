import { useEffect, useState } from 'react'
import {
  ref,
  query,
  orderByKey,
  limitToLast,
  onValue
} from 'firebase/database'

import { db } from '../firebase'

export default function IoTMonitor() {
  const [firebaseSensor, setFirebaseSensor] = useState(null)
  const [history, setHistory] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const sensorRef = query(
      ref(db, 'sensor_readings/node1'),
      orderByKey(),
      limitToLast(10)
    )

    const unsubscribe = onValue(
      sensorRef,
      (snapshot) => {
        const data = []

        snapshot.forEach((child) => {
          const value = child.val()

          data.push({
            timestamp: child.key,
            ph: value?.ph ?? 0,
            tds: value?.tds ?? 0,
            temperature: value?.temp ?? 0
          })
        })

        setHistory(data)

        // Get latest reading
        if (data.length > 0) {
          setFirebaseSensor(data[data.length - 1])
          setConnected(true)
        }
      },
      (error) => {
        console.error('Firebase error:', error)
        setConnected(false)
      }
    )

    return () => unsubscribe()
  }, [])

  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold">
          Live Sensor Monitoring
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Real-time water quality values received from ESP32 through Firebase
        </p>
      </div>

      {/* CONNECTION STATUS */}
      <div className="card">
        <div className="flex items-center justify-between">

          <div>
            <h3 className="font-semibold">
              ESP32 Sensor Connection
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              Firebase Realtime Database
            </p>
          </div>

          <div className="flex items-center gap-2">

            <span
              className={`w-3 h-3 rounded-full ${
                connected
                  ? 'bg-green-500'
                  : 'bg-red-500'
              }`}
            />

            <span
              className={`font-medium ${
                connected
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {connected ? 'Connected' : 'Disconnected'}
            </span>

          </div>
        </div>
      </div>

      {/* CURRENT SENSOR VALUES */}
      <div className="card">

        <div className="flex items-center justify-between mb-5">

          <div>
            <h3 className="text-lg font-semibold">
              Current Sensor Values
            </h3>

            <p className="text-sm text-slate-500">
              Latest reading from ESP32
            </p>
          </div>

          {firebaseSensor && (
            <span className="text-xs text-slate-400">
              Live
            </span>
          )}

        </div>

        {!firebaseSensor ? (

          <div className="text-center py-12 text-slate-400">
            Waiting for sensor data...
          </div>

        ) : (

          <div className="grid grid-cols-3 gap-5">

            {/* pH */}
            <div className="border rounded-xl p-5">

              <p className="text-sm text-slate-500">
                pH
              </p>

              <p className="text-3xl font-bold mt-2">
                {Number(firebaseSensor.ph).toFixed(2)}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                pH level
              </p>

            </div>


            {/* TDS */}
            <div className="border rounded-xl p-5">

              <p className="text-sm text-slate-500">
                TDS
              </p>

              <p className="text-3xl font-bold mt-2">
                {Number(firebaseSensor.tds).toFixed(1)}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                ppm
              </p>

            </div>


            {/* Temperature */}
            <div className="border rounded-xl p-5">

              <p className="text-sm text-slate-500">
                Temperature
              </p>

              <p className="text-3xl font-bold mt-2">
                {Number(firebaseSensor.temperature).toFixed(1)}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                °C
              </p>

            </div>

          </div>

        )}

      </div>


      {/* SENSOR DETAILS */}
      {firebaseSensor && (
        <div className="card">

          <h3 className="font-semibold mb-4">
            Sensor Details
          </h3>

          <div className="grid grid-cols-3 gap-4">

            <div>
              <p className="text-xs text-slate-500">
                Device
              </p>

              <p className="font-medium mt-1">
                ESP32 - Node 1
              </p>
            </div>


            <div>
              <p className="text-xs text-slate-500">
                Data Source
              </p>

              <p className="font-medium mt-1">
                Firebase
              </p>
            </div>


            <div>
              <p className="text-xs text-slate-500">
                Last Update
              </p>

              <p className="font-medium mt-1">
                {firebaseSensor.timestamp}
              </p>
            </div>

          </div>

        </div>
      )}


      {/* HISTORY */}
      <div className="card">

        <h3 className="font-semibold mb-4">
          Recent Sensor Readings
        </h3>

        <div className="overflow-x-auto">

          <table className="w-full text-sm">

            <thead>

              <tr className="text-left text-xs text-slate-500 border-b">

                <th className="pb-3">
                  Time
                </th>

                <th className="pb-3">
                  pH
                </th>

                <th className="pb-3">
                  TDS (ppm)
                </th>

                <th className="pb-3">
                  Temperature (°C)
                </th>

              </tr>

            </thead>

            <tbody>

              {history
                .slice()
                .reverse()
                .map((reading, index) => (

                  <tr
                    key={index}
                    className="border-b border-slate-100"
                  >

                    <td className="py-3">
                      {reading.timestamp}
                    </td>

                    <td>
                      {Number(reading.ph).toFixed(2)}
                    </td>

                    <td>
                      {Number(reading.tds).toFixed(1)}
                    </td>

                    <td>
                      {Number(reading.temperature).toFixed(1)}
                    </td>

                  </tr>

                ))}

              {!history.length && (

                <tr>

                  <td
                    colSpan="4"
                    className="py-8 text-center text-slate-400"
                  >
                    No Firebase sensor readings available
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}