import { useEffect, useState } from 'react'
import { getLocations, addLocation } from '../api/client'

export default function Locations() {
  const [locations, setLocations] = useState([])
  const [form, setForm] = useState({ name: '', latitude: '', longitude: '', device_id: '' })

  const load = () => getLocations().then((r) => setLocations(r.data)).catch(() => {})

  useEffect(() => { load() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    await addLocation({
      name: form.name,
      latitude: parseFloat(form.latitude),
      longitude: parseFloat(form.longitude),
      device_id: form.device_id,
    })
    setForm({ name: '', latitude: '', longitude: '', device_id: '' })
    load()
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Monitoring Sites</h2>
        <p className="text-sm text-slate-500 mt-1">Track water quality across multiple locations with connected sensors</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Add Monitoring Point</h3>
          <form onSubmit={handleAdd} className="space-y-3">
            {[
              ['name', 'Location Name'], ['latitude', 'Latitude'], ['longitude', 'Longitude'],
              ['device_id', 'ESP32 Device ID (optional)'],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input className="input" required={key !== 'device_id'} value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
            <button type="submit" className="btn-primary">Add Location</button>
          </form>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Active Monitoring Points</h3>
          <div className="space-y-3">
            {locations.map((loc) => (
              <div key={loc.id} className="border border-slate-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{loc.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{loc.id} · {loc.device_id}</div>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">{loc.status}</span>
                </div>
                <div className="text-xs text-slate-500 mt-2">
                  Lat {loc.latitude}, Lon {loc.longitude}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card bg-slate-50">
        <h3 className="font-semibold mb-2">Map Integration (Coming Soon)</h3>
        <p className="text-sm text-slate-600">
          Connect each monitoring site to an interactive map for geographic visualisation of water quality across regions.
        </p>
      </div>
    </div>
  )
}
