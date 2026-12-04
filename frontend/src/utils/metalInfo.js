/** WHO limits (mg/L), health impacts, and risk explanations */

export const METAL_INFO = {
  Pb: {
    name: 'Lead',
    symbol: 'Pb',
    whoLimit: 0.01,
    unit: 'mg/L',
    healthImpact: 'Damages the nervous system, kidneys, and brain — especially harmful to children and pregnant women.',
    sources: 'Old pipes, industrial discharge, battery waste, paint.',
    riskLevel: (ratio) => (ratio >= 10 ? 'critical' : ratio >= 5 ? 'high' : ratio >= 1 ? 'moderate' : 'safe'),
  },
  As: {
    name: 'Arsenic',
    symbol: 'As',
    whoLimit: 0.01,
    unit: 'mg/L',
    healthImpact: 'Long-term exposure causes skin lesions, cancer, cardiovascular disease, and diabetes.',
    sources: 'Natural geology, mining, pesticides, industrial effluents.',
    riskLevel: (ratio) => (ratio >= 10 ? 'critical' : ratio >= 5 ? 'high' : ratio >= 1 ? 'moderate' : 'safe'),
  },
  Cd: {
    name: 'Cadmium',
    symbol: 'Cd',
    whoLimit: 0.003,
    unit: 'mg/L',
    healthImpact: 'Accumulates in kidneys, causes bone disease (Itai-itai), and is classified as a carcinogen.',
    sources: 'Electroplating, batteries, fertilisers, smelting.',
    riskLevel: (ratio) => (ratio >= 10 ? 'critical' : ratio >= 5 ? 'high' : ratio >= 1 ? 'moderate' : 'safe'),
  },
  Hg: {
    name: 'Mercury',
    symbol: 'Hg',
    whoLimit: 0.006,
    unit: 'mg/L',
    healthImpact: 'Neurotoxic — affects brain development, causes tremors, memory loss, and kidney damage.',
    sources: 'Mining, coal burning, dental amalgam, industrial waste.',
    riskLevel: (ratio) => (ratio >= 10 ? 'critical' : ratio >= 5 ? 'high' : ratio >= 1 ? 'moderate' : 'safe'),
  },
  Cr: {
    name: 'Chromium',
    symbol: 'Cr',
    whoLimit: 0.05,
    unit: 'mg/L',
    healthImpact: 'Hexavalent chromium causes allergic reactions, lung cancer, and liver/kidney damage.',
    sources: 'Tanneries, electroplating, textile dyeing, steel manufacturing.',
    riskLevel: (ratio) => (ratio >= 10 ? 'critical' : ratio >= 5 ? 'high' : ratio >= 1 ? 'moderate' : 'safe'),
  },
}

export const INDEX_INFO = {
  hpi: {
    label: 'Heavy Metal Pollution Index',
    short: 'HPI',
    description: 'Composite score of all heavy metals weighted by WHO standards. Above 100 = unsafe for drinking.',
    thresholds: [
      { max: 25, label: 'Excellent', color: 'green' },
      { max: 50, label: 'Good', color: 'lime' },
      { max: 75, label: 'Poor', color: 'yellow' },
      { max: 100, label: 'Very Poor', color: 'orange' },
      { max: Infinity, label: 'Unsafe', color: 'red' },
    ],
  },
  hei: {
    label: 'Heavy Metal Evaluation Index',
    short: 'HEI',
    description: 'Sum of each metal concentration divided by its maximum allowable limit. Above 80 = high contamination.',
    thresholds: [
      { max: 40, label: 'Low', color: 'green' },
      { max: 80, label: 'Medium', color: 'yellow' },
      { max: Infinity, label: 'High', color: 'red' },
    ],
  },
  npi: {
    label: 'Nemerow Pollution Index',
    short: 'NPI',
    description: 'Combines average and peak pollution levels. Above 3.0 = severe contamination.',
    thresholds: [
      { max: 1, label: 'Clean', color: 'green' },
      { max: 2, label: 'Moderate', color: 'yellow' },
      { max: 3, label: 'Heavy', color: 'orange' },
      { max: Infinity, label: 'Severe', color: 'red' },
    ],
  },
}

export function analyzeMetals(metalsData) {
  if (!metalsData?.metals || !metalsData?.metal_ratios) return []
  return Object.entries(metalsData.metals).map(([symbol, value]) => {
    const info = METAL_INFO[symbol]
    const ratio = metalsData.metal_ratios[symbol] ?? value / (info?.whoLimit || 1)
    const timesAbove = ratio.toFixed(1)
    return {
      symbol,
      name: info?.name || symbol,
      value,
      whoLimit: info?.whoLimit,
      ratio,
      timesAbove,
      risk: info?.riskLevel(ratio) || 'safe',
      healthImpact: info?.healthImpact,
      sources: info?.sources,
      exceedsWHO: ratio >= 1,
    }
  }).sort((a, b) => b.ratio - a.ratio)
}

export function getUnsafeReason(metalsData, qualityStatus) {
  const metals = analyzeMetals(metalsData)
  const high = metals.filter((m) => m.exceedsWHO)
  if (!high.length && qualityStatus === 'Safe') {
    return { title: 'Water is within safe limits', reasons: [], highMetals: [] }
  }
  const reasons = high.map((m) =>
    `${m.name} (${m.symbol}) is ${m.timesAbove}× above the WHO safe limit of ${m.whoLimit} mg/L. ${m.healthImpact}`
  )
  if (qualityStatus === 'Unsafe') {
    reasons.unshift('Overall water quality is classified as UNSAFE — multiple heavy metals exceed WHO drinking water guidelines.')
  } else if (qualityStatus === 'Contaminated') {
    reasons.unshift('Water shows significant contamination — one or more metals are above acceptable levels.')
  }
  return { title: 'Why is this water unsafe?', reasons, highMetals: high }
}

export const RISK_COLORS = {
  safe: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  moderate: 'bg-amber-100 text-amber-800 border-amber-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200',
}

export const RISK_BAR_COLORS = {
  safe: 'bg-emerald-500',
  moderate: 'bg-amber-500',
  high: 'bg-orange-500',
  critical: 'bg-red-500',
}

/** Match backend classify_water_quality logic */
export function deriveQualityStatus(indices) {
  if (!indices) return 'Unknown'
  const hpi = indices.hpi ?? 0
  const hei = indices.hei ?? 0
  const npi = indices.npi ?? 0
  if (hpi > 100 || hei > 80 || npi > 3.0) return 'Unsafe'
  if (hpi > 75 || hei > 40 || npi > 2.0) return 'Contaminated'
  if (hpi > 50 || hei > 20 || npi > 1.0) return 'Moderate'
  return 'Safe'
}
