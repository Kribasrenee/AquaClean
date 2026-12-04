import { useEffect, useMemo, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../firebase'

/*
=========================================================
AQUACLEAN - CAMPUS WATER MONITORING MAP

For now the positions are approximate/demo positions.
Later we can change only the x/y values to match
the actual KEC campus layout.

CSE = currently connected ESP32 node
Other locations = demonstration data
=========================================================
*/


// =======================================================
// CAMPUS LOCATIONS
// =======================================================

const campusLocations = [

  // -------------------------------------------------------
  // DEPARTMENTS
  // -------------------------------------------------------

  {
    id: 'cse',
    name: 'Computer Science & Engineering',
    shortName: 'CSE',
    type: 'Department',
    x: 38,
    y: 25,
    tank: 'CSE Main Water Tank',
    node: 'ESP32 Node 1',
    ph: 7.18,
    tds: 242,
    temperature: 28.3,
    status: 'safe'
  },

  {
    id: 'ece',
    name: 'Electronics & Communication Engineering',
    shortName: 'ECE',
    type: 'Department',
    x: 55,
    y: 25,
    tank: 'ECE Water Tank',
    node: 'Demo Node',
    ph: 7.08,
    tds: 285,
    temperature: 28.5,
    status: 'safe'
  },

  {
    id: 'eee',
    name: 'Electrical & Electronics Engineering',
    shortName: 'EEE',
    type: 'Department',
    x: 72,
    y: 25,
    tank: 'EEE Water Tank',
    node: 'Demo Node',
    ph: 7.24,
    tds: 276,
    temperature: 28.2,
    status: 'safe'
  },

  {
    id: 'mech',
    name: 'Mechanical Engineering',
    shortName: 'MECH',
    type: 'Department',
    x: 25,
    y: 40,
    tank: 'Mechanical Water Tank',
    node: 'Demo Node',
    ph: 7.12,
    tds: 315,
    temperature: 28.7,
    status: 'safe'
  },

  {
    id: 'civil',
    name: 'Civil Engineering',
    shortName: 'CIVIL',
    type: 'Department',
    x: 45,
    y: 40,
    tank: 'Civil Water Tank',
    node: 'Demo Node',
    ph: 7.31,
    tds: 268,
    temperature: 28.4,
    status: 'safe'
  },

  {
    id: 'it',
    name: 'Information Technology',
    shortName: 'IT',
    type: 'Department',
    x: 65,
    y: 40,
    tank: 'IT Water Tank',
    node: 'Demo Node',
    ph: 7.05,
    tds: 295,
    temperature: 28.6,
    status: 'safe'
  },

  {
    id: 'chemical',
    name: 'Chemical Engineering',
    shortName: 'CHEMICAL',
    type: 'Department',
    x: 82,
    y: 40,
    tank: 'Chemical Water Tank',
    node: 'Demo Node',
    ph: 7.16,
    tds: 305,
    temperature: 28.8,
    status: 'safe'
  },

  {
    id: 'ct-ug',
    name: 'Computer Technology - UG',
    shortName: 'CT-UG',
    type: 'Department',
    x: 30,
    y: 55,
    tank: 'CT-UG Water Tank',
    node: 'Demo Node',
    ph: 7.28,
    tds: 248,
    temperature: 28.1,
    status: 'safe'
  },

  {
    id: 'aids',
    name: 'Artificial Intelligence & Data Science',
    shortName: 'AI & DS',
    type: 'Department',
    x: 50,
    y: 55,
    tank: 'AI & DS Water Tank',
    node: 'Demo Node',
    ph: 7.21,
    tds: 231,
    temperature: 28.3,
    status: 'safe'
  },

  {
    id: 'csd',
    name: 'Computer Science & Design',
    shortName: 'CSD',
    type: 'Department',
    x: 70,
    y: 55,
    tank: 'CSD Water Tank',
    node: 'Demo Node',
    ph: 7.14,
    tds: 257,
    temperature: 28.5,
    status: 'safe'
  },
  

  // -------------------------------------------------------
  // HOSTELS
  // -------------------------------------------------------

  {
    id: 'kaveri',
    name: 'Kaveri Ladies Hostel',
    shortName: 'KAVERI',
    type: 'Hostel',
    x: 25,
    y: 75,
    tank: 'Kaveri Hostel Tank',
    node: 'Demo Node',
    ph: 7.21,
    tds: 285,
    temperature: 28.7,
    status: 'safe'
  },

  {
    id: 'amaravathi',
    name: 'Amaravathi Ladies Hostel',
    shortName: 'AMARAVATHI',
    type: 'Hostel',
    x: 42,
    y: 75,
    tank: 'Amaravathi Hostel Tank',
    node: 'Demo Node',
    ph: 7.11,
    tds: 301,
    temperature: 28.9,
    status: 'safe'
  },

  {
    id: 'bhavani',
    name: 'Bhavani Ladies Hostel',
    shortName: 'BHAVANI',
    type: 'Hostel',
    x: 59,
    y: 75,
    tank: 'Bhavani Hostel Tank',
    node: 'Demo Node',
    ph: 6.88,
    tds: 354,
    temperature: 29.2,
    status: 'safe'
  },

  {
    id: 'dheeran',
    name: 'Dheeran Mens Hostel',
    shortName: 'DHEERAN',
    type: 'Hostel',
    x: 76,
    y: 75,
    tank: 'Dheeran Hostel Tank',
    node: 'Demo Node',
    ph: 7.08,
    tds: 289,
    temperature: 29.0,
    status: 'safe'
  },

  {
    id: 'valluvar',
    name: 'Valluvar Mens Hostel',
    shortName: 'VALLUVAR',
    type: 'Hostel',
    x: 25,
    y: 88,
    tank: 'Valluvar Hostel Tank',
    node: 'Demo Node',
    ph: 7.17,
    tds: 273,
    temperature: 28.8,
    status: 'safe'
  },

  {
    id: 'ilango',
    name: 'Ilango Mens Hostel',
    shortName: 'ILANGO',
    type: 'Hostel',
    x: 42,
    y: 88,
    tank: 'Ilango Hostel Tank',
    node: 'Demo Node',
    ph: 7.32,
    tds: 265,
    temperature: 28.6,
    status: 'safe'
  },

  {
    id: 'bharathi',
    name: 'Bharathi Mens Hostel',
    shortName: 'BHARATHI',
    type: 'Hostel',
    x: 59,
    y: 88,
    tank: 'Bharathi Hostel Tank',
    node: 'Demo Node',
    ph: 7.02,
    tds: 311,
    temperature: 29.1,
    status: 'safe'
  },

  {
    id: 'kamban',
    name: 'Kamban Mens Hostel',
    shortName: 'KAMBAN',
    type: 'Hostel',
    x: 76,
    y: 88,
    tank: 'Kamban Hostel Tank',
    node: 'Demo Node',
    ph: 7.27,
    tds: 247,
    temperature: 28.4,
    status: 'safe'
  },


  // -------------------------------------------------------
  // FACILITIES
  // -------------------------------------------------------

  {
    id: 'library',
    name: 'Central Library',
    shortName: 'LIBRARY',
    type: 'Facility',
    x: 12,
    y: 30,
    tank: 'Library Water Tank',
    node: 'Demo Node',
    ph: 7.20,
    tds: 256,
    temperature: 28.3,
    status: 'safe'
  },

  {
    id: 'medical',
    name: 'Medical Centre',
    shortName: 'MEDICAL',
    type: 'Facility',
    x: 88,
    y: 55,
    tank: 'Medical Centre Tank',
    node: 'Demo Node',
    ph: 7.28,
    tds: 241,
    temperature: 28.1,
    status: 'safe'
  },

  {
    id: 'canteen',
    name: 'Campus Canteen',
    shortName: 'CANTEEN',
    type: 'Facility',
    x: 88,
    y: 75,
    tank: 'Canteen Water Tank',
    node: 'Demo Node',
    ph: 7.04,
    tds: 326,
    temperature: 29.0,
    status: 'safe'
  }

]


// =======================================================
// STATUS COLORS
// =======================================================

const statusInfo = {

  safe: {
    label: 'SAFE',
    color: 'bg-emerald-500',
    text: 'text-emerald-600',
    light: 'bg-emerald-50',
    border: 'border-emerald-200'
  },

  warning: {
    label: 'WARNING',
    color: 'bg-amber-500',
    text: 'text-amber-600',
    light: 'bg-amber-50',
    border: 'border-amber-200'
  },

  unsafe: {
    label: 'UNSAFE',
    color: 'bg-red-500',
    text: 'text-red-600',
    light: 'bg-red-50',
    border: 'border-red-200'
  }

}


const getLocationStatus = (ph, tds) => {
  if (ph < 6.5 || ph > 8.5 || tds > 500) {
    return 'unsafe'
  }
  if (ph < 7 || tds > 300) {
    return 'warning'
  }
  return 'safe'
}

// =======================================================
// MAIN COMPONENT
// =======================================================

export default function CampusMonitoring() {

  const [selectedLocation, setSelectedLocation] =
    useState(campusLocations[0])

  const [filter, setFilter] =
    useState('All')

  const [search, setSearch] =
    useState('')

  const [zoom, setZoom] =
    useState(1)

  const [liveReading, setLiveReading] =
    useState(null)

  useEffect(() => {
    const sensorRef = ref(db, 'sensor_readings/node1')

    const unsubscribe = onValue(sensorRef, (snapshot) => {
      const data = snapshot.val()
      if (!data) {
        setLiveReading(null)
        return
      }

      const entries = Object.entries(data)
      const latestEntry = entries[entries.length - 1]
      const latestValue = latestEntry?.[1] || {}

      const ph = Number(latestValue.ph ?? latestValue.pH ?? latestValue.PH ?? 0)
      const tds = Number(latestValue.tds ?? latestValue.TDS ?? latestValue.tds_ppm ?? 0)
      const temperature = Number(latestValue.temp ?? latestValue.temperature ?? latestValue.Temperature ?? 0)

      setLiveReading({
        ph: Number.isFinite(ph) ? ph : 0,
        tds: Number.isFinite(tds) ? tds : 0,
        temperature: Number.isFinite(temperature) ? temperature : 0,
        timestamp: latestValue.timestamp ?? Date.now(),
      })
    })

    return () => unsubscribe()
  }, [])

  const displayLocations = useMemo(() => {
    if (!liveReading) return campusLocations

    return campusLocations.map((location) => {
      if (location.id !== 'ct-ug') return location

      return {
        ...location,
        node: 'ESP32 Node 1',
        ph: liveReading.ph,
        tds: liveReading.tds,
        temperature: liveReading.temperature,
        status: getLocationStatus(liveReading.ph, liveReading.tds),
      }
    })
  }, [liveReading])

  const resolvedSelectedLocation = useMemo(() => {
    if (!selectedLocation) return null
    const match = displayLocations.find((location) => location.id === selectedLocation.id)
    return match || selectedLocation
  }, [displayLocations, selectedLocation])

  const lastUpdatedText =
    resolvedSelectedLocation?.id === 'ct-ug' && liveReading
      ? new Date(liveReading.timestamp).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      : '11:24 AM'


  // =====================================================
  // FILTER LOCATIONS
  // =====================================================

  const filteredLocations = useMemo(() => {

    return displayLocations.filter(location => {

      const matchesFilter =
        filter === 'All' ||
        location.type === filter

      const matchesSearch =
        location.name
          .toLowerCase()
          .includes(search.toLowerCase())

      return matchesFilter && matchesSearch

    })

  }, [displayLocations, filter, search])


  // =====================================================
  // COUNTS
  // =====================================================

  const safeCount =
    displayLocations.filter(x => x.status === 'safe').length

  const warningCount =
    displayLocations.filter(x => x.status === 'warning').length

  const unsafeCount =
    displayLocations.filter(x => x.status === 'unsafe').length


  // =====================================================
  // SELECT LOCATION
  // =====================================================

  const handleLocationClick = (location) => {

    setSelectedLocation(location)

  }


  return (

    <div className="min-h-screen bg-slate-100">


      {/* =================================================
          HEADER
      ================================================= */}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">

        <div className="px-5 py-4">

          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">


            {/* TITLE */}

            <div>

              <div className="flex items-center gap-2">

                <div className="w-9 h-9 rounded-xl bg-teal-700 flex items-center justify-center text-white text-lg">
                  💧
                </div>

                <div>

                  <h1 className="text-lg font-bold text-slate-800">
                    Campus Water Monitoring
                  </h1>

                  <p className="text-xs text-slate-500">
                    AquaClean · KEC Campus
                  </p>

                </div>

              </div>

            </div>


            {/* SEARCH */}

            <div className="relative w-full lg:w-80">

              <span className="absolute left-3 top-2.5 text-slate-400">
                🔍
              </span>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campus location..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-teal-500"
              />

            </div>

          </div>

        </div>


        {/* =================================================
            FILTER BAR
        ================================================= */}

        <div className="px-5 pb-3 flex gap-2 overflow-x-auto">

          {[
            'All',
            'Department',
            'Hostel',
            'Facility'
          ].map(item => (

            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`
                px-4 py-1.5
                rounded-full
                text-xs
                font-medium
                whitespace-nowrap
                transition
                ${
                  filter === item
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }
              `}
            >

              {item}

            </button>

          ))}

        </div>

      </header>


      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <div className="p-4">


        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4">


          {/* =================================================
              MAP
          ================================================= */}

          <div className="relative bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">


            {/* MAP TOOLBAR */}

            <div className="absolute top-4 left-4 right-4 z-30 flex justify-between pointer-events-none">


              {/* LOCATION INFO */}

              <div className="bg-white/95 backdrop-blur rounded-xl shadow-md border border-slate-200 px-4 py-2 pointer-events-auto">

                <p className="text-[10px] uppercase tracking-widest text-slate-400">
                  Campus Map
                </p>

                <p className="text-sm font-bold text-slate-800">
                  Kongu Engineering College
                </p>

              </div>


              {/* ZOOM */}

              <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden pointer-events-auto">

                <button
                  onClick={() =>
                    setZoom(prev =>
                      Math.min(prev + 0.15, 1.6)
                    )
                  }
                  className="block w-10 h-10 text-xl text-slate-600 hover:bg-slate-100 border-b border-slate-200"
                >
                  +
                </button>

                <button
                  onClick={() =>
                    setZoom(prev =>
                      Math.max(prev - 0.15, 0.75)
                    )
                  }
                  className="block w-10 h-10 text-xl text-slate-600 hover:bg-slate-100"
                >
                  −
                </button>

              </div>

            </div>


            {/* =================================================
                MAP SURFACE
            ================================================= */}

            <div className="h-[680px] overflow-auto bg-[#e8f0e4]">

              <div
                className="relative min-w-[900px] min-h-[900px] transition-transform duration-300 origin-top-left"
                style={{
                  transform: `scale(${zoom})`
                }}
              >


                {/* =========================================
                    MAP BACKGROUND
                ========================================= */}

                <div className="absolute inset-0 bg-[#e8f0e4]">


                  {/* PARK / GREEN AREAS */}

                  <div className="absolute left-[4%] top-[5%] w-[18%] h-[20%] rounded-[40%] bg-[#d3e7cc]" />

                  <div className="absolute right-[3%] top-[15%] w-[18%] h-[22%] rounded-[45%] bg-[#d3e7cc]" />

                  <div className="absolute left-[3%] bottom-[5%] w-[20%] h-[20%] rounded-[45%] bg-[#d3e7cc]" />

                  <div className="absolute right-[4%] bottom-[3%] w-[22%] h-[20%] rounded-[45%] bg-[#d3e7cc]" />


                  {/* =======================================
                      ROADS
                  ======================================= */}

                  {/* Main vertical road */}

                  <div className="absolute left-[8%] top-0 bottom-0 w-12 bg-[#d1d5db]" />


                  {/* Central vertical road */}

                  <div className="absolute left-[48%] top-0 bottom-0 w-14 bg-[#d1d5db]" />


                  {/* Right road */}

                  <div className="absolute right-[8%] top-0 bottom-0 w-12 bg-[#d1d5db]" />


                  {/* Horizontal roads */}

                  <div className="absolute left-0 right-0 top-[32%] h-11 bg-[#d1d5db]" />

                  <div className="absolute left-0 right-0 top-[58%] h-11 bg-[#d1d5db]" />

                  <div className="absolute left-0 right-0 top-[79%] h-11 bg-[#d1d5db]" />


                  {/* ROAD LINES */}

                  <div className="absolute left-0 right-0 top-[34%] border-t border-dashed border-white" />

                  <div className="absolute left-0 right-0 top-[60%] border-t border-dashed border-white" />

                  <div className="absolute left-0 right-0 top-[81%] border-t border-dashed border-white" />


                  {/* =======================================
                      CAMPUS LABELS
                  ======================================= */}

                  <div className="absolute left-[43%] top-[4%] text-xs font-bold text-slate-500 tracking-widest">
                    ACADEMIC ZONE
                  </div>

                  <div className="absolute left-[43%] top-[66%] text-xs font-bold text-slate-500 tracking-widest">
                    HOSTEL ZONE
                  </div>


                  {/* =======================================
                      BUILDING SHAPES
                  ======================================= */}

                  <div className="absolute left-[28%] top-[9%] w-44 h-20 bg-white/70 border border-slate-300 rounded-lg shadow-sm" />

                  <div className="absolute left-[68%] top-[9%] w-44 h-20 bg-white/70 border border-slate-300 rounded-lg shadow-sm" />

                  <div className="absolute left-[18%] top-[46%] w-44 h-20 bg-white/70 border border-slate-300 rounded-lg shadow-sm" />

                  <div className="absolute left-[68%] top-[46%] w-44 h-20 bg-white/70 border border-slate-300 rounded-lg shadow-sm" />


                  {/* SPORTS AREA */}

                  <div className="absolute left-[33%] top-[68%] w-[32%] h-[12%] rounded-[50%] bg-[#c9e0c1] border-4 border-[#b4d2ab] flex items-center justify-center">

                    <span className="text-xs font-semibold text-slate-500">
                      SPORTS / OPEN AREA
                    </span>

                  </div>


                  {/* =======================================
                      LOCATION MARKERS
                  ======================================= */}

                  {filteredLocations.map(location => {

                    const status =
                      statusInfo[location.status]

                    const isSelected =
                      resolvedSelectedLocation?.id === location.id


                    return (

                      <button
                        key={location.id}
                        onClick={() =>
                          handleLocationClick(location)
                        }
                        className={`
                          absolute
                          -translate-x-1/2
                          -translate-y-1/2
                          group
                          transition-all
                          duration-200
                          focus:outline-none
                          ${
                            isSelected
                              ? 'z-40 scale-110'
                              : 'z-20 hover:z-30 hover:scale-105'
                          }
                        `}
                        style={{
                          left: `${location.x}%`,
                          top: `${location.y}%`
                        }}
                      >


                        {/* =================================
                            MARKER
                        ================================= */}

                        <div className="relative">


                          {/* PIN */}

                          <div
                            className={`
                              w-12
                              h-12
                              rounded-full
                              flex
                              items-center
                              justify-center
                              shadow-lg
                              border-4
                              border-white
                              ${status.color}
                            `}
                          >

                            <span className="text-white text-lg">
                              💧
                            </span>

                          </div>


                          {/* PIN POINT */}

                          <div
                            className={`
                              absolute
                              left-1/2
                              -bottom-2
                              -translate-x-1/2
                              w-3
                              h-3
                              rotate-45
                              ${status.color}
                            `}
                          />


                          {/* STATUS DOT */}

                          <span
                            className={`
                              absolute
                              -right-1
                              -top-1
                              w-4
                              h-4
                              rounded-full
                              border-2
                              border-white
                              ${status.color}
                            `}
                          />


                          {/* LABEL */}

                          <div
                            className={`
                              absolute
                              top-14
                              left-1/2
                              -translate-x-1/2
                              whitespace-nowrap
                              bg-white
                              px-2
                              py-1
                              rounded-md
                              shadow-sm
                              border
                              text-[10px]
                              font-bold
                              text-slate-700
                              ${
                                isSelected
                                  ? 'border-teal-500'
                                  : 'border-slate-200'
                              }
                            `}
                          >

                            {location.shortName}

                          </div>


                          {/* ESP32 */}

                          {location.node === 'ESP32 Node 1' && (

                            <div className="absolute -top-3 -left-3 w-5 h-5 rounded-full bg-cyan-500 border-2 border-white flex items-center justify-center">

                              <span className="text-[8px] text-white">
                                📡
                              </span>

                            </div>

                          )}

                        </div>

                      </button>

                    )

                  })}


                  {/* NORTH */}

                  <div className="absolute right-8 top-8 flex flex-col items-center">

                    <span className="text-sm font-bold text-slate-600">
                      N
                    </span>

                    <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[15px] border-l-transparent border-r-transparent border-b-slate-600" />

                  </div>


                </div>

              </div>

            </div>


            {/* =================================================
                MAP LEGEND
            ================================================= */}

            <div className="absolute bottom-4 left-4 bg-white rounded-xl shadow-md border border-slate-200 px-4 py-3">

              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Water Quality
              </p>

              <div className="flex gap-4">

                <div className="flex items-center gap-1.5 text-xs text-slate-600">

                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />

                  Safe

                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-600">

                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />

                  Warning

                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-600">

                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />

                  Unsafe

                </div>

              </div>

            </div>


          </div>


          {/* =================================================
              DETAILS PANEL
          ================================================= */}

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">


            {resolvedSelectedLocation && (

              <>

                {/* -------------------------------------------
                    DETAILS HEADER
                ------------------------------------------- */}

                <div className="bg-gradient-to-br from-teal-800 to-cyan-700 text-white p-6">

                  <div className="flex items-start justify-between">

                    <div>

                      <div className="text-[10px] uppercase tracking-widest text-cyan-200">
                        {resolvedSelectedLocation.type}
                      </div>

                      <h2 className="text-xl font-bold mt-1">
                        {resolvedSelectedLocation.name}
                      </h2>

                    </div>


                    <div
                      className={`
                        w-4
                        h-4
                        rounded-full
                        ${
                          resolvedSelectedLocation.status === 'safe'
                            ? 'bg-emerald-400'
                            : resolvedSelectedLocation.status === 'warning'
                            ? 'bg-amber-400'
                            : 'bg-red-400'
                        }
                      `}
                    />

                  </div>

                </div>


                {/* -------------------------------------------
                    TANK
                ------------------------------------------- */}

                <div className="p-5">


                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-cyan-50 border border-cyan-100">

                    <div className="w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center text-2xl">
                      💧
                    </div>

                    <div>

                      <p className="text-[10px] text-cyan-600 uppercase tracking-wider">
                        Water Tank
                      </p>

                      <p className="font-bold text-slate-800">
                        {resolvedSelectedLocation.tank}
                      </p>

                    </div>

                  </div>


                  {/* -----------------------------------------
                      STATUS
                  ----------------------------------------- */}

                  <div
                    className={`
                      mt-4
                      p-4
                      rounded-2xl
                      ${
                        statusInfo[resolvedSelectedLocation.status].light
                      }
                      border
                      ${
                        statusInfo[resolvedSelectedLocation.status].border
                      }
                    `}
                  >

                    <div className="flex items-center justify-between">

                      <span className="text-xs text-slate-500">
                        Water Quality Status
                      </span>

                      <span
                        className={`
                          font-bold
                          text-sm
                          ${
                            statusInfo[
                              resolvedSelectedLocation.status
                            ].text
                          }
                        `}
                      >
                        ●{' '}
                        {
                          statusInfo[
                            resolvedSelectedLocation.status
                          ].label
                        }
                      </span>

                    </div>

                  </div>


                  {/* -----------------------------------------
                      READINGS
                  ----------------------------------------- */}

                  <div className="mt-5">

                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Current Readings
                    </p>


                    <div className="grid grid-cols-2 gap-3 mt-3">


                      {/* PH */}

                      <div className="bg-slate-50 rounded-2xl p-4">

                        <p className="text-xs text-slate-500">
                          pH
                        </p>

                        <p className="text-2xl font-bold text-slate-800 mt-1">
                          {resolvedSelectedLocation.ph}
                        </p>

                        <p className="text-[10px] text-slate-400">
                          Safe range: 6.5–8.5
                        </p>

                      </div>


                      {/* TDS */}

                      <div className="bg-slate-50 rounded-2xl p-4">

                        <p className="text-xs text-slate-500">
                          TDS
                        </p>

                        <p className="text-2xl font-bold text-slate-800 mt-1">
                          {resolvedSelectedLocation.tds}
                        </p>

                        <p className="text-[10px] text-slate-400">
                          ppm
                        </p>

                      </div>


                      {/* TEMPERATURE */}

                      <div className="bg-slate-50 rounded-2xl p-4">

                        <p className="text-xs text-slate-500">
                          Temperature
                        </p>

                        <p className="text-2xl font-bold text-slate-800 mt-1">
                          {resolvedSelectedLocation.temperature}
                        </p>

                        <p className="text-[10px] text-slate-400">
                          °C
                        </p>

                      </div>


                      {/* NODE */}

                      <div className="bg-slate-50 rounded-2xl p-4">

                        <p className="text-xs text-slate-500">
                          Sensor
                        </p>

                        <p
                          className={`
                            text-sm
                            font-bold
                            mt-2
                            ${
                              resolvedSelectedLocation.node ===
                              'ESP32 Node 1'
                                ? 'text-cyan-600'
                                : 'text-slate-700'
                            }
                          `}
                        >
                          {resolvedSelectedLocation.node}
                        </p>

                      </div>

                    </div>

                  </div>


                  {/* -----------------------------------------
                      LAST UPDATED
                  ----------------------------------------- */}

                  <div className="mt-5 pt-4 border-t border-slate-100">

                    <div className="flex justify-between py-2">

                      <span className="text-xs text-slate-500">
                        Last Updated
                      </span>

                      <span className="text-xs font-semibold text-slate-800">
                        {lastUpdatedText}
                      </span>

                    </div>


                    <div className="flex justify-between py-2">

                      <span className="text-xs text-slate-500">
                        Tank
                      </span>

                      <span className="text-xs font-semibold text-slate-800">
                        {resolvedSelectedLocation.tank}
                      </span>

                    </div>

                  </div>


                  {/* -----------------------------------------
                      ESP32 MESSAGE
                  ----------------------------------------- */}

                  {resolvedSelectedLocation.node ===
                    'ESP32 Node 1' && (

                    <div className="mt-4 p-4 rounded-2xl bg-cyan-50 border border-cyan-100">

                      <div className="flex items-center gap-2">

                        <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />

                        <span className="text-xs font-bold text-cyan-800">
                          LIVE SENSOR NODE
                        </span>

                      </div>

                      <p className="text-[11px] text-cyan-700 mt-2">
                        This location represents your currently
                        connected ESP32 water monitoring node.
                      </p>

                    </div>

                  )}


                  {/* -----------------------------------------
                      DEMO MESSAGE
                  ----------------------------------------- */}

                  {resolvedSelectedLocation.node !==
                    'ESP32 Node 1' && (

                    <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">

                      <p className="text-[11px] text-slate-500">
                        Demonstration data for this campus
                        location. The location can later be
                        connected to a dedicated ESP32 node.
                      </p>

                    </div>

                  )}

                </div>

              </>

            )}

          </div>

        </div>

      </div>


      {/* =================================================
          CAMPUS SUMMARY
      ================================================= */}

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">


        <div className="bg-white rounded-2xl border border-slate-200 p-4">

          <p className="text-xs text-slate-500">
            Monitored Locations
          </p>

          <p className="text-2xl font-bold text-slate-800 mt-1">
            {campusLocations.length}
          </p>

        </div>


        <div className="bg-white rounded-2xl border border-emerald-100 p-4">

          <p className="text-xs text-slate-500">
            Safe
          </p>

          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {safeCount}
          </p>

        </div>


        <div className="bg-white rounded-2xl border border-amber-100 p-4">

          <p className="text-xs text-slate-500">
            Warning
          </p>

          <p className="text-2xl font-bold text-amber-600 mt-1">
            {warningCount}
          </p>

        </div>


        <div className="bg-white rounded-2xl border border-red-100 p-4">

          <p className="text-xs text-slate-500">
            Unsafe
          </p>

          <p className="text-2xl font-bold text-red-600 mt-1">
            {unsafeCount}
          </p>

        </div>

      </div>


    </div>

  )

}