export const DEFAULT_SAMPLE = {
  sample_id: 'S001',
  trend_factor: 1.05,
  // Sensor-readable parameters (IoT / field probes) — display only; not used as ML features
  ph: 7.2,
  temperature: 26.5,
  tds: 320,
  turbidity: 3.5,
  conductivity: 500,
  lead: 0.10,
  arsenic: 0.05,
  cadmium: 0.04,
  mercury: 0.005,
  chromium: 0.25,
  aluminium: 1.5,
  ammonia: 12.0,
  barium: 1.2,
  chloramine: 3.5,
  copper: 0.7,
  flouride: 0.8,
  bacteria: 0.3,
  viruses: 0.2,
  nitrates: 10.0,
  nitrites: 1.3,
  perchlorate: 20.0,
  radium: 2.5,
  selenium: 0.05,
  silver: 0.15,
  uranium: 0.03,
}

export const IOT_PRESETS = {
  safe: {
    label: 'Safe Water',
    device_id: 'SIM-SAFE',
    location_name: 'Clean River Intake',
    ph: 7.4, tds: 180, turbidity: 1.2, conductivity: 280, temperature: 25.0,
    lab_values: { lead: 0.005, arsenic: 0.005, cadmium: 0.001, mercury: 0.001, chromium: 0.020 },
  },
  moderate: {
    label: 'Moderate Pollution',
    device_id: 'SIM-MOD',
    location_name: 'Polluted Lake',
    ph: 6.5, tds: 450, turbidity: 4.5, conductivity: 650, temperature: 26.5,
    lab_values: { lead: 0.030, arsenic: 0.020, cadmium: 0.015, mercury: 0.005, chromium: 0.120 },
  },
  unsafe: {
    label: 'Unsafe / Industrial',
    device_id: 'SIM-UNSAFE',
    location_name: 'Industrial Discharge',
    ph: 5.8, tds: 850, turbidity: 8.5, conductivity: 1200, temperature: 28.0,
    lab_values: { lead: 0.100, arsenic: 0.050, cadmium: 0.040, mercury: 0.010, chromium: 0.250 },
  },
}

export const DEFAULT_IOT = {
  device_id: 'ESP32-001',
  location_id: 'LOC-001',
  location_name: 'River Intake A',
  ph: 7.2,
  tds: 320,
  turbidity: 3.5,
  conductivity: 500,
  temperature: 26.5,
  latitude: 13.08,
  longitude: 80.27,
}

export const METAL_LABELS = ['Pb', 'As', 'Cd', 'Hg', 'Cr']

export function alertColor(level) {
  const map = { CRITICAL: 'red', HIGH: 'orange', MODERATE: 'yellow', LOW: 'green' }
  return map[level] || 'gray'
}

export function statusBadge(status) {
  const map = {
    Safe: 'bg-green-100 text-green-800',
    Moderate: 'bg-yellow-100 text-yellow-800',
    Contaminated: 'bg-orange-100 text-orange-800',
    Unsafe: 'bg-red-100 text-red-800',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}
