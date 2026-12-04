import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Prediction from './pages/Prediction'
import IoTMonitor from './pages/IoTMonitor'
import { getHealth } from './api/client'
import Maintenance from './pages/Maintenance'
import CampusMonitoring from './pages/CampusMonitoring'

export default function App() {
  const [health, setHealth] = useState(null)

  useEffect(() => {
    getHealth().then((r) => setHealth(r.data)).catch(() => setHealth({ models_ready: false }))
  }, [])

  return (
    <Routes>
      <Route element={<Layout health={health} />}>
        <Route index element={<Dashboard />} />
        <Route path="predict" element={<Prediction />} />
        <Route path="iot" element={<IoTMonitor />} />
        <Route path="/campus-monitoring" element={<CampusMonitoring />} />
        <Route path="/maintenance" element={<Maintenance />} />
      </Route>
    </Routes>
  )
}
