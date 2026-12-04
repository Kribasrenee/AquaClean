import { NavLink, Outlet } from 'react-router-dom'

const links = [
  {
    to: '/',
    label: 'Overview',
    end: true
  },
  {
    to: '/predict',
    label: 'Water Analysis'
  },
  {
    to: '/iot',
    label: 'Live Sensors'
  },
  {
    to: '/campus-monitoring',
    label: 'Campus Monitoring'
  },
  {
    to: '/maintenance',
    label: 'Maintenance'
  }
]

export default function Layout({ health }) {

  return (

    <div className="min-h-screen flex bg-slate-50">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="w-64 bg-gradient-to-b from-teal-900 to-cyan-900 text-white flex flex-col shadow-xl flex-shrink-0">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="p-5 border-b border-white/10">

          <div>

            <h1 className="text-base font-bold leading-tight">
              AquaClean
            </h1>

            <p className="text-[11px] text-teal-200">
              Water Quality Intelligence
            </p>

          </div>


          {/* =================================================
              SYSTEM STATUS
          ================================================= */}

          <div className="mt-4 flex items-center gap-2 text-xs bg-white/10 rounded-lg px-3 py-2">

            <span
              className={`w-2 h-2 rounded-full ${
                health?.status === 'ok'
                  ? 'bg-green-400 animate-pulse'
                  : 'bg-red-400'
              }`}
            />

            <span>
              {health?.status === 'ok'
                ? 'System online'
                : 'System offline'}
            </span>

          </div>

        </div>


        {/* =================================================
            NAVIGATION
        ================================================= */}

        <nav className="flex-1 p-3 space-y-1">

          {links.map((l) => (

            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-white/20 font-semibold shadow-sm text-white'
                    : 'hover:bg-white/10 text-teal-100'
                }`
              }
            >

              {/* LABEL */}

              <span>
                {l.label}
              </span>

            </NavLink>

          ))}

        </nav>


        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="p-4 text-[11px] text-teal-300/80 border-t border-white/10">

          <div>
            Heavy Metal Pollution Monitor
          </div>

          <div className="mt-1">
            HPI · HEI · NPI · ML Prediction
          </div>

        </div>

      </aside>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="flex-1 overflow-auto min-w-0">

        <Outlet />

      </main>

    </div>

  )
}