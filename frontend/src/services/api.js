const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5088'

/**
 * @param {Record<string, string | number | boolean | undefined | null>} params
 */
export function buildQuery(params) {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    sp.set(k, String(v))
  })
  const q = sp.toString()
  return q ? `?${q}` : ''
}

/**
 * @param {import('./types').SearchParams} params
 * @returns {Promise<import('./types').DaycareListItem[]>}
 */
export async function searchDaycares(params) {
  const q = buildQuery({
    lat: params.lat,
    lng: params.lng,
    radius: params.radius,
    maxAge: params.maxAge,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    type: params.type,
    availability: params.availability,
    minRating: params.minRating,
    openNow: params.openNow,
    page: params.page ?? 1,
    pageSize: params.pageSize ?? 24,
  })
  const res = await fetch(`${API_BASE}/api/daycares${q}`)
  if (!res.ok) throw new Error(`Search failed: ${res.status}`)
  return res.json()
}

/**
 * @param {string} id
 * @returns {Promise<import('./types').DaycareDetail>}
 */
export async function getDaycare(id) {
  const res = await fetch(`${API_BASE}/api/daycares/${encodeURIComponent(id)}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Load failed: ${res.status}`)
  return res.json()
}

const MAPBOX = import.meta.env.VITE_MAPBOX_TOKEN

/**
 * @param {string} query
 * @returns {Promise<{ lat: number; lng: number; label: string } | null>}
 */
export async function geocodeAddress(query) {
  const q = query.trim()
  if (!q) return null
  if (!MAPBOX) return null
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json?access_token=${MAPBOX}&limit=1`
  const res = await fetch(url)
  if (!res.ok) return null
  const data = await res.json()
  const f = data.features?.[0]
  if (!f?.center) return null
  return { lat: f.center[1], lng: f.center[0], label: f.place_name }
}

export function getMapboxToken() {
  return MAPBOX ?? ''
}
