import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutGrid, Map as MapIcon, LocateFixed } from 'lucide-react'
import { DaycareCard } from '../components/DaycareCard'
const DaycareMap = lazy(() =>
  import('../components/DaycareMap').then((m) => ({ default: m.DaycareMap })),
)
import { ListingsSkeleton } from '../components/ListingsSkeleton'
import { searchDaycares } from '../services/api'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useBookmarks } from '../hooks/useBookmarks'

const DEFAULT = { lat: 37.7749, lng: -122.4194 }

function num(sp, key, fallback) {
  const v = sp.get(key)
  if (v === null || v === '') return fallback
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

function bool(sp, key) {
  return sp.get(key) === 'true'
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { toggleBookmark, isBookmarked } = useBookmarks()

  const [radius, setRadius] = useState(() => num(searchParams, 'radius', 25))
  const [maxAge, setMaxAge] = useState(() => num(searchParams, 'maxAge', 48))
  const [minPrice, setMinPrice] = useState(() => num(searchParams, 'minPrice', 0))
  const [maxPrice, setMaxPrice] = useState(() => num(searchParams, 'maxPrice', 140))
  const [type, setType] = useState(() => searchParams.get('type') ?? 'all')
  const [availability, setAvailability] = useState(() => searchParams.get('availability') ?? 'all')
  const [minRating, setMinRating] = useState(() => num(searchParams, 'minRating', 0))
  const [openNow, setOpenNow] = useState(() => bool(searchParams, 'openNow'))
  const [lat, setLat] = useState(() => num(searchParams, 'lat', DEFAULT.lat))
  const [lng, setLng] = useState(() => num(searchParams, 'lng', DEFAULT.lng))

  const [mapMode, setMapMode] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const filterSnapshot = useMemo(
    () => ({
      radius,
      maxAge,
      minPrice,
      maxPrice,
      type,
      availability,
      minRating,
      openNow,
      lat,
      lng,
    }),
    [
      radius,
      maxAge,
      minPrice,
      maxPrice,
      type,
      availability,
      minRating,
      openNow,
      lat,
      lng,
    ],
  )

  const debounced = useDebouncedValue(filterSnapshot, 280)

  const apiParams = useMemo(() => {
    const p = {
      lat: debounced.lat,
      lng: debounced.lng,
      radius: debounced.radius,
      maxAge: debounced.maxAge,
      minPrice: debounced.minPrice,
      maxPrice: debounced.maxPrice,
      pageSize: 48,
    }
    if (debounced.type && debounced.type !== 'all') p.type = debounced.type
    if (debounced.availability && debounced.availability !== 'all')
      p.availability = debounced.availability
    if (debounced.minRating > 0) p.minRating = debounced.minRating
    if (debounced.openNow) p.openNow = true
    return p
  }, [debounced])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    ;(async () => {
      try {
        const list = await searchDaycares(apiParams)
        if (!cancelled) setItems(list)
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load')
          setItems([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [apiParams])

  useEffect(() => {
    const next = new URLSearchParams()
    next.set('lat', String(debounced.lat))
    next.set('lng', String(debounced.lng))
    next.set('radius', String(debounced.radius))
    next.set('maxAge', String(debounced.maxAge))
    next.set('minPrice', String(debounced.minPrice))
    next.set('maxPrice', String(debounced.maxPrice))
    if (debounced.type !== 'all') next.set('type', debounced.type)
    if (debounced.availability !== 'all')
      next.set('availability', debounced.availability)
    if (debounced.minRating > 0) next.set('minRating', String(debounced.minRating))
    if (debounced.openNow) next.set('openNow', 'true')
    setSearchParams(next, { replace: true })
  }, [debounced, setSearchParams])

  function locateMe() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude)
        setLng(pos.coords.longitude)
      },
      () => {},
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-white">
            Find your match
          </h1>
          <p className="mt-2 text-slate-400">
            Filters update live — no reload. Showing care near your search point.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMapMode(false)}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium transition ${!mapMode ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/15'}`}
          >
            <LayoutGrid className="h-4 w-4" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setMapMode(true)}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium transition ${mapMode ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/15'}`}
          >
            <MapIcon className="h-4 w-4" />
            Map
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 space-y-6 lg:w-80">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-xl backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Filters
              </h2>
              <button
                type="button"
                onClick={locateMe}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-1 text-xs font-medium text-sky-200 hover:bg-sky-500/30"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                Near me
              </button>
            </div>

            <label className="mb-5 block text-sm">
              <span className="mb-2 block text-slate-400">Radius · {radius} km</span>
              <input
                type="range"
                min={1}
                max={60}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </label>

            <label className="mb-5 block text-sm">
              <span className="mb-2 block text-slate-400">
                Child age (months) · {maxAge}
              </span>
              <input
                type="range"
                min={0}
                max={72}
                value={maxAge}
                onChange={(e) => setMaxAge(Number(e.target.value))}
                className="w-full accent-fuchsia-500"
              />
            </label>

            <div className="mb-5 grid grid-cols-2 gap-3">
              <label className="text-sm">
                <span className="mb-1 block text-slate-400">Min $ / day</span>
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-slate-400">Max $ / day</span>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
                />
              </label>
            </div>

            <label className="mb-5 block text-sm">
              <span className="mb-2 block text-slate-400">Type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-white"
              >
                <option value="all">Any</option>
                <option value="home">Home daycare</option>
                <option value="business">Business / center</option>
              </select>
            </label>

            <label className="mb-5 block text-sm">
              <span className="mb-2 block text-slate-400">Availability</span>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-white"
              >
                <option value="all">Any</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
              </select>
            </label>

            <label className="mb-5 block text-sm">
              <span className="mb-2 block text-slate-400">Min rating · {minRating.toFixed(1)}</span>
              <input
                type="range"
                min={0}
                max={5}
                step={0.5}
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={openNow}
                onChange={(e) => setOpenNow(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-black/40 accent-sky-500"
              />
              <span className="text-slate-300">Open now (8am–6pm local)</span>
            </label>
          </div>
        </aside>

        <div className="min-h-[480px] flex-1">
          {error && (
            <p className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          )}
          {mapMode ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-[min(70vh,640px)]"
            >
              {loading ? (
                <div className="flex h-full min-h-[320px] items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-slate-400">
                  Loading map…
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="flex h-full min-h-[320px] items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-slate-400">
                      Loading map…
                    </div>
                  }
                >
                  <DaycareMap items={items} focus={{ lat, lng }} />
                </Suspense>
              )}
            </motion.div>
          ) : loading ? (
            <ListingsSkeleton count={6} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-2">
              {items.map((d, i) => (
                <DaycareCard
                  key={d.id}
                  daycare={d}
                  index={i}
                  bookmarked={isBookmarked(d.id)}
                  onToggleBookmark={toggleBookmark}
                />
              ))}
              {items.length === 0 && (
                <p className="col-span-full text-center text-slate-500">
                  No listings match — try widening radius or price.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
