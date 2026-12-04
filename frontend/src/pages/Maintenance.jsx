import { useMemo, useState } from 'react'

export default function Maintenance() {

  // =========================================================
  // SINGLE AQUACLEAN NODE MAINTENANCE DATA
  // =========================================================

  const [maintenanceItems, setMaintenanceItems] = useState([
    {
      id: 1,
      name: 'Main Water Tank',
      type: 'Tank',
      location: 'AquaClean Monitoring Unit',
      lastMaintenance: '2026-08-10',
      nextMaintenance: '2026-09-10',
      interval: 'Monthly',
      status: 'Good',

      steps: [
        'Switch off the monitoring unit before cleaning.',
        'Drain the tank if required.',
        'Remove visible dirt, sediment and deposits.',
        'Clean the inside of the tank using clean water and an appropriate cleaning method.',
        'Rinse the tank thoroughly before refilling.',
        'Check for leakage or physical damage.',
        'Refill the tank and verify that the monitoring system is working.'
      ],

      warning:
        'Do not allow cleaning chemicals to remain inside the tank before taking water-quality measurements.'
    },

    {
      id: 2,
      name: 'pH Sensor',
      type: 'Sensor',
      location: 'AquaClean Monitoring Unit',
      lastMaintenance: '2026-08-15',
      nextMaintenance: '2026-09-15',
      interval: 'Monthly',
      status: 'Good',

      steps: [
        'Disconnect the pH sensor from the monitoring unit.',
        'Rinse the sensor gently with clean or distilled water.',
        'Do not rub the sensing glass aggressively.',
        'Check the sensor for dirt, cracks or visible damage.',
        'Calibrate the sensor using appropriate standard pH buffer solutions.',
        'Reconnect the sensor to the ESP32.',
        'Test the reading using a known water sample.'
      ],

      warning:
        'The pH sensor should be handled carefully because the sensing element can be damaged easily.'
    },

    {
      id: 3,
      name: 'TDS Sensor',
      type: 'Sensor',
      location: 'AquaClean Monitoring Unit',
      lastMaintenance: '2026-08-12',
      nextMaintenance: '2026-09-12',
      interval: 'Monthly',
      status: 'Good',

      steps: [
        'Remove the TDS probe from the water.',
        'Rinse the probe with clean water.',
        'Remove any visible deposits from the probe.',
        'Check the probe and cable for damage.',
        'Verify the sensor connection to the ESP32.',
        'Calibrate the TDS measurement if required.',
        'Place the probe back into the water and verify the reading.'
      ],

      warning:
        'TDS readings can vary when the probe is dirty or not properly immersed.'
    },

    {
      id: 4,
      name: 'Temperature Sensor',
      type: 'Sensor',
      location: 'AquaClean Monitoring Unit',
      lastMaintenance: '2026-08-18',
      nextMaintenance: '2026-09-18',
      interval: 'Monthly',
      status: 'Good',

      steps: [
        'Inspect the temperature sensor and cable.',
        'Check that the sensor is properly connected.',
        'Clean the sensor surface gently.',
        'Make sure the sensor is properly positioned in the water.',
        'Check the temperature value in the dashboard.',
        'Compare the reading with a reference thermometer if required.'
      ],

      warning:
        'Keep the electrical connection protected from direct water exposure.'
    },

    {
      id: 5,
      name: 'ESP32 Monitoring Unit',
      type: 'Controller',
      location: 'AquaClean Monitoring Unit',
      lastMaintenance: '2026-08-20',
      nextMaintenance: '2026-09-20',
      interval: 'Monthly',
      status: 'Good',

      steps: [
        'Switch off the ESP32 before inspecting the wiring.',
        'Check the USB or power connection.',
        'Inspect sensor wires and connectors.',
        'Make sure there are no loose connections.',
        'Check that the ESP32 is communicating with Firebase.',
        'Power the system back on.',
        'Verify that sensor values are appearing in the dashboard.'
      ],

      warning:
        'Never expose the ESP32 board or its electrical connections directly to water.'
    }
  ])

  const [selectedItem, setSelectedItem] = useState(null)

  // =========================================================
  // DATE CALCULATIONS
  // =========================================================

  const today = new Date()

  const getDaysRemaining = (date) => {

    const dueDate = new Date(date)

    const difference =
      dueDate.getTime() - today.getTime()

    return Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    )
  }

  const getStatus = (item) => {

    const days =
      getDaysRemaining(item.nextMaintenance)

    if (days < 0) {
      return 'Overdue'
    }

    if (days <= 7) {
      return 'Due Soon'
    }

    return 'Good'
  }

  // =========================================================
  // CALCULATED DATA
  // =========================================================

  const updatedItems = useMemo(() => {

    return maintenanceItems.map(item => ({

      ...item,

      calculatedStatus:
        getStatus(item),

      daysRemaining:
        getDaysRemaining(
          item.nextMaintenance
        )

    }))

  }, [maintenanceItems])

  const totalItems =
    updatedItems.length

  const overdueItems =
    updatedItems.filter(
      item =>
        item.calculatedStatus === 'Overdue'
    ).length

  const dueSoonItems =
    updatedItems.filter(
      item =>
        item.calculatedStatus === 'Due Soon'
    ).length

  const goodItems =
    updatedItems.filter(
      item =>
        item.calculatedStatus === 'Good'
    ).length

  // =========================================================
  // COMPLETE MAINTENANCE
  // =========================================================

  const completeMaintenance = (id) => {

    const todayString =
      new Date()
        .toISOString()
        .split('T')[0]

    setMaintenanceItems(prev =>
      prev.map(item => {

        if (item.id !== id) {
          return item
        }

        const nextDate =
          new Date()

        nextDate.setMonth(
          nextDate.getMonth() + 1
        )

        const nextMaintenance =
          nextDate
            .toISOString()
            .split('T')[0]

        return {

          ...item,

          lastMaintenance:
            todayString,

          nextMaintenance,

          status: 'Good'

        }

      })
    )

    setSelectedItem(null)
  }

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (date) => {

    return new Date(date).toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  // =========================================================
  // STATUS STYLE
  // =========================================================

  const statusStyle = (status) => {

    if (status === 'Overdue') {

      return {
        badge:
          'bg-red-100 text-red-700 border-red-200',

        dot:
          'bg-red-500'
      }

    }

    if (status === 'Due Soon') {

      return {
        badge:
          'bg-amber-100 text-amber-700 border-amber-200',

        dot:
          'bg-amber-500'
      }

    }

    return {

      badge:
        'bg-green-100 text-green-700 border-green-200',

      dot:
        'bg-green-500'

    }
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (

    <div className="p-6 max-w-7xl mx-auto space-y-6">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="bg-gradient-to-r from-teal-600 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">

        <div className="flex items-center justify-between">

          <div>

            <div className="flex items-center gap-2 mb-2">

              <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs">
                Node 1
              </span>

              <span className="px-2.5 py-1 rounded-full bg-green-400/20 text-xs text-green-100">
                Monitoring Active
              </span>

            </div>

            <h1 className="text-2xl font-bold">
              Maintenance
            </h1>

            <p className="text-teal-100 text-sm mt-1">
              Maintenance schedule and service guide for the AquaClean monitoring unit
            </p>

          </div>

          <div className="hidden sm:block text-right">

            <p className="text-xs text-teal-100">
              MONITORING UNIT
            </p>

            <p className="text-lg font-semibold">
              AQUACLEAN NODE 1
            </p>

          </div>

        </div>

      </header>


      {/* =====================================================
          SUMMARY
      ===================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

          <p className="text-sm text-slate-500">
            Total Equipment
          </p>

          <p className="text-3xl font-bold text-slate-800 mt-2">
            {totalItems}
          </p>

          <p className="text-xs text-slate-400 mt-1">
            Node 1 equipment
          </p>

        </div>


        <div className="bg-white rounded-xl border border-green-200 p-5 shadow-sm">

          <p className="text-sm text-slate-500">
            Up to Date
          </p>

          <p className="text-3xl font-bold text-green-600 mt-2">
            {goodItems}
          </p>

          <p className="text-xs text-green-600 mt-1">
            Maintenance on schedule
          </p>

        </div>


        <div className="bg-white rounded-xl border border-amber-200 p-5 shadow-sm">

          <p className="text-sm text-slate-500">
            Due Soon
          </p>

          <p className="text-3xl font-bold text-amber-600 mt-2">
            {dueSoonItems}
          </p>

          <p className="text-xs text-amber-600 mt-1">
            Within 7 days
          </p>

        </div>


        <div className="bg-white rounded-xl border border-red-200 p-5 shadow-sm">

          <p className="text-sm text-slate-500">
            Overdue
          </p>

          <p className="text-3xl font-bold text-red-600 mt-2">
            {overdueItems}
          </p>

          <p className="text-xs text-red-600 mt-1">
            Requires attention
          </p>

        </div>

      </div>


      {/* =====================================================
          OVERDUE ALERT
      ===================================================== */}

      {overdueItems > 0 && (

        <div className="rounded-xl border border-red-200 bg-red-50 p-4">

          <div className="flex items-start gap-3">

            <div className="text-xl">
              ⚠️
            </div>

            <div>

              <h3 className="font-semibold text-red-800">
                Maintenance Attention Required
              </h3>

              <p className="text-sm text-red-700 mt-1">
                {overdueItems} equipment item
                {overdueItems > 1 ? 's are' : ' is'} overdue.
                Please complete the required maintenance.
              </p>

            </div>

          </div>

        </div>

      )}


      {/* =====================================================
          MAINTENANCE SCHEDULE
      ===================================================== */}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        <div className="p-5 border-b border-slate-200">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-lg font-semibold text-slate-800">
                Maintenance Schedule
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Equipment connected to AquaClean Node 1.
              </p>

            </div>

            <div className="text-xs text-slate-400">
              {totalItems} items
            </div>

          </div>

        </div>


        <div className="overflow-x-auto">

          <table className="w-full">

            <thead className="bg-slate-50">

              <tr>

                <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase">
                  Equipment
                </th>

                <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase">
                  Type
                </th>

                <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase">
                  Last Maintenance
                </th>

                <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase">
                  Next Maintenance
                </th>

                <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase">
                  Status
                </th>

                <th className="text-right px-5 py-4 text-xs font-semibold text-slate-500 uppercase">
                  Action
                </th>

              </tr>

            </thead>


            <tbody className="divide-y divide-slate-100">

              {updatedItems.map(item => {

                const style =
                  statusStyle(
                    item.calculatedStatus
                  )

                return (

                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition"
                  >

                    <td className="px-5 py-4">

                      <div className="font-medium text-slate-800">
                        {item.name}
                      </div>

                      <div className="text-xs text-slate-400 mt-1">
                        {item.location}
                      </div>

                    </td>


                    <td className="px-5 py-4">

                      <span className="text-sm text-slate-600">
                        {item.type}
                      </span>

                    </td>


                    <td className="px-5 py-4">

                      <span className="text-sm text-slate-600">
                        {formatDate(
                          item.lastMaintenance
                        )}
                      </span>

                    </td>


                    <td className="px-5 py-4">

                      <span className="text-sm text-slate-600">
                        {formatDate(
                          item.nextMaintenance
                        )}
                      </span>

                    </td>


                    <td className="px-5 py-4">

                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${style.badge}`}
                      >

                        <span
                          className={`w-2 h-2 rounded-full ${style.dot}`}
                        />

                        {item.calculatedStatus}

                      </span>

                      <p
                        className={`text-xs mt-1 ${
                          item.daysRemaining < 0
                            ? 'text-red-500'
                            : 'text-slate-400'
                        }`}
                      >

                        {item.daysRemaining < 0

                          ? `${Math.abs(
                              item.daysRemaining
                            )} days overdue`

                          : item.daysRemaining === 0

                            ? 'Due today'

                            : `${item.daysRemaining} days remaining`

                        }

                      </p>

                    </td>


                    <td className="px-5 py-4 text-right">

                      <button
                        onClick={() =>
                          setSelectedItem(item)
                        }
                        className="px-3 py-2 rounded-lg bg-teal-50 text-teal-700 text-xs font-medium hover:bg-teal-100 transition"
                      >
                        View Guide
                      </button>

                    </td>

                  </tr>

                )

              })}

            </tbody>

          </table>

        </div>

      </div>


      {/* =====================================================
          HOW TO MAINTAIN
      ===================================================== */}

      <section>

        <div className="mb-4">

          <h2 className="text-lg font-semibold text-slate-800">
            Maintenance Guide
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Basic procedures for keeping the AquaClean monitoring system reliable.
          </p>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">


          {/* SENSOR CALIBRATION */}

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-xl mb-4">
              🧪
            </div>

            <h3 className="font-semibold text-slate-800">
              Sensor Calibration
            </h3>

            <ol className="mt-3 space-y-2 text-sm text-slate-500">

              <li>
                1. Remove the sensor from the water.
              </li>

              <li>
                2. Rinse it with clean/distilled water.
              </li>

              <li>
                3. Use the appropriate calibration solution.
              </li>

              <li>
                4. Verify the reading after calibration.
              </li>

            </ol>

            <button
              onClick={() =>
                setSelectedItem(
                  maintenanceItems.find(
                    item => item.name === 'pH Sensor'
                  )
                )
              }
              className="mt-4 text-sm font-medium text-teal-600 hover:text-teal-700"
            >
              View pH guide →
            </button>

          </div>


          {/* TANK CLEANING */}

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

            <div className="w-10 h-10 rounded-lg bg-cyan-50 flex items-center justify-center text-xl mb-4">
              💧
            </div>

            <h3 className="font-semibold text-slate-800">
              Tank Cleaning
            </h3>

            <ol className="mt-3 space-y-2 text-sm text-slate-500">

              <li>
                1. Stop the monitoring system.
              </li>

              <li>
                2. Drain the tank if necessary.
              </li>

              <li>
                3. Remove sediment and deposits.
              </li>

              <li>
                4. Rinse thoroughly before refilling.
              </li>

            </ol>

            <button
              onClick={() =>
                setSelectedItem(
                  maintenanceItems.find(
                    item => item.name === 'Main Water Tank'
                  )
                )
              }
              className="mt-4 text-sm font-medium text-teal-600 hover:text-teal-700"
            >
              View tank guide →
            </button>

          </div>


          {/* ESP32 */}

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-xl mb-4">
              🔌
            </div>

            <h3 className="font-semibold text-slate-800">
              ESP32 Inspection
            </h3>

            <ol className="mt-3 space-y-2 text-sm text-slate-500">

              <li>
                1. Switch off the power.
              </li>

              <li>
                2. Check sensor connections.
              </li>

              <li>
                3. Inspect wires for damage.
              </li>

              <li>
                4. Verify Firebase data after restart.
              </li>

            </ol>

            <button
              onClick={() =>
                setSelectedItem(
                  maintenanceItems.find(
                    item =>
                      item.name === 'ESP32 Monitoring Unit'
                  )
                )
              }
              className="mt-4 text-sm font-medium text-teal-600 hover:text-teal-700"
            >
              View ESP32 guide →
            </button>

          </div>

        </div>

      </section>


    

      {/* =====================================================
          MODAL / DETAILED GUIDE
      ===================================================== */}

      {selectedItem && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

            <div className="p-6">


              <div className="flex items-start justify-between">

                <div>

                  <p className="text-xs text-teal-600 font-medium uppercase">
                    Maintenance Guide
                  </p>

                  <h2 className="text-xl font-semibold text-slate-800 mt-1">
                    {selectedItem.name}
                  </h2>

                </div>

                <button
                  onClick={() =>
                    setSelectedItem(null)
                  }
                  className="text-slate-400 hover:text-slate-700 text-xl"
                >
                  ×
                </button>

              </div>


              {/* STATUS */}

              <div className="mt-5 p-4 rounded-xl bg-slate-50">

                <div className="grid grid-cols-2 gap-4">

                  <div>

                    <p className="text-xs text-slate-400">
                      Last Maintenance
                    </p>

                    <p className="text-sm font-medium text-slate-700 mt-1">
                      {formatDate(
                        selectedItem.lastMaintenance
                      )}
                    </p>

                  </div>


                  <div>

                    <p className="text-xs text-slate-400">
                      Next Maintenance
                    </p>

                    <p className="text-sm font-medium text-slate-700 mt-1">
                      {formatDate(
                        selectedItem.nextMaintenance
                      )}
                    </p>

                  </div>

                </div>

              </div>


              {/* STEPS */}

              <div className="mt-6">

                <h3 className="font-semibold text-slate-800">
                  Steps to Perform
                </h3>

                <div className="mt-3 space-y-3">

                  {selectedItem.steps.map(
                    (step, index) => (

                      <div
                        key={index}
                        className="flex gap-3"
                      >

                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-semibold">
                          {index + 1}
                        </div>

                        <p className="text-sm text-slate-600 pt-0.5">
                          {step}
                        </p>

                      </div>

                    )
                  )}

                </div>

              </div>


              {/* WARNING */}

              <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200">

                <p className="text-xs font-semibold text-amber-800">
                  Important
                </p>

                <p className="text-sm text-amber-700 mt-1">
                  {selectedItem.warning}
                </p>

              </div>


              {/* COMPLETE */}

              <button
                onClick={() =>
                  completeMaintenance(
                    selectedItem.id
                  )
                }
                className="w-full mt-6 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition"
              >
                ✓ Mark Maintenance Completed
              </button>


              <button
                onClick={() =>
                  setSelectedItem(null)
                }
                className="w-full mt-2 py-2.5 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition"
              >
                Close

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )
}