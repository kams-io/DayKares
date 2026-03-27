import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Map, { Marker, Popup } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { getMapboxToken } from '../services/api'

/**
 * @param {{
 *   items: import('../services/types').DaycareListItem[]
 *   focus?: { lat: number; lng: number } | null
 * }} props
 */
export function DaycareMap({ items, focus }) {
  const navigate = useNavigate()
  const token = getMapboxToken()
  const [popupId, setPopupId] = useState(null)

  const initialView = useMemo(() => {
    const lat = focus?.lat ?? items[0]?.lat ?? 37.7749
    const lng = focus?.lng ?? items[0]?.lng ?? -122.4194
    return { latitude: lat, longitude: lng, zoom: focus ? 11 : 9.5 }
  }, [focus, items])

  if (!token) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-gradient-to-br from-sky-900/40 to-fuchsia-900/30 p-8 text-center">
        <p className="max-w-sm text-sm text-slate-300">
          Add a <code className="rounded bg-white/10 px-1.5 py-0.5">VITE_MAPBOX_TOKEN</code> to{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5">frontend/.env</code> to enable the live map.
        </p>
        <p className="mt-3 text-xs text-slate-500">
          Get a free token at mapbox.com — list view still works without it.
        </p>
      </div>
    )
  }

  const popup = items.find((d) => d.id === popupId)

  return (
    <div className="relative h-full min-h-[320px] overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
      <Map
        mapboxAccessToken={token}
        initialViewState={initialView}
        style={{ width: '100%', height: '100%', minHeight: 360 }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        reuseMaps
      >
        {items.map((d) => (
          <Marker
            key={d.id}
            longitude={d.lng}
            latitude={d.lat}
            anchor="bottom"
            onClick={(e) => {
              e.originalEvent.stopPropagation()
              setPopupId(d.id)
            }}
          >
            <button
              type="button"
              className="flex h-9 w-9 -translate-y-1 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-sky-400 to-fuchsia-500 text-xs font-bold text-white shadow-lg ring-2 ring-black/30 transition hover:scale-110"
              aria-label={d.name}
            >
              DK
            </button>
          </Marker>
        ))}
        {popup && (
          <Popup
            longitude={popup.lng}
            latitude={popup.lat}
            anchor="top"
            onClose={() => setPopupId(null)}
            closeButton
            closeOnClick={false}
            maxWidth="280px"
          >
            <div className="text-slate-900">
              <p className="font-semibold">{popup.name}</p>
              <p className="text-xs text-slate-600">
                {popup.city} · ${Number(popup.pricePerDay).toFixed(0)}/day
              </p>
              <button
                type="button"
                onClick={() => navigate(`/daycare/${popup.id}`)}
                className="mt-2 text-xs font-medium text-sky-600 hover:underline"
              >
                View profile
              </button>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  )
}
