import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { MapPin, Sparkles, ArrowRight } from 'lucide-react'
import { DaycareCard } from '../components/DaycareCard'
import { ListingsSkeleton } from '../components/ListingsSkeleton'
import { searchDaycares, geocodeAddress } from '../services/api'
import { fadeUp, stagger } from '../animations/variants'
import { useBookmarks } from '../hooks/useBookmarks'

const DEFAULT = { lat: 37.7749, lng: -122.4194 }

export function LandingPage() {
  const navigate = useNavigate()
  const { toggleBookmark, isBookmarked } = useBookmarks()
  const [query, setQuery] = useState('San Francisco, CA')
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [geoPending, setGeoPending] = useState(false)

  const { scrollY } = useScroll()
  const bgY = useTransform(scrollY, [0, 500], [0, 120])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const list = await searchDaycares({
          lat: DEFAULT.lat,
          lng: DEFAULT.lng,
          radius: 45,
          pageSize: 6,
        })
        if (!cancelled) setFeatured(list.slice(0, 6))
      } catch {
        if (!cancelled) setFeatured([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function goSearch(coords = DEFAULT) {
    const sp = new URLSearchParams()
    sp.set('lat', String(coords.lat))
    sp.set('lng', String(coords.lng))
    sp.set('radius', '25')
    navigate(`/search?${sp.toString()}`)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGeoPending(true)
    try {
      const g = await geocodeAddress(query)
      if (g) await goSearch({ lat: g.lat, lng: g.lng })
      else await goSearch()
    } finally {
      setGeoPending(false)
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) return
    setGeoPending(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await goSearch({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoPending(false)
      },
      () => {
        goSearch()
        setGeoPending(false)
      },
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }

  return (
    <div className="overflow-hidden">
      <section className="relative min-h-[88vh] px-4 pb-24 pt-16 sm:px-6">
        <motion.div
          style={{ y: bgY }}
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-sky-500/25 blur-[120px]" />
          <div className="absolute -right-40 bottom-0 h-[480px] w-[480px] rounded-full bg-fuchsia-600/20 blur-[120px]" />
          <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-[100px]" />
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-4xl text-center"
        >
          <motion.div
            variants={fadeUp}
            custom={0}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-sky-200/90 backdrop-blur-md"
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            Trusted care, beautifully discovered
          </motion.div>
          <motion.h1
            variants={fadeUp}
            custom={1}
            className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl md:text-7xl"
          >
            Daycares you will{' '}
            <span className="bg-gradient-to-r from-sky-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
              love
            </span>
            <br />
            — near you.
          </motion.h1>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="mx-auto mt-6 max-w-2xl text-lg text-slate-400"
          >
            Search licensed home and center-based care with live filters, maps, and a calm,
            premium experience built for busy parents.
          </motion.p>

          <motion.form
            variants={fadeUp}
            custom={3}
            onSubmit={handleSubmit}
            className="mx-auto mt-12 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-stretch"
          >
            <label className="relative flex flex-1 items-center rounded-2xl border border-white/15 bg-white/5 px-4 py-3 shadow-inner backdrop-blur-xl focus-within:border-sky-400/50">
              <MapPin className="mr-2 h-5 w-5 shrink-0 text-sky-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="City or neighborhood"
                className="w-full bg-transparent text-base text-white placeholder:text-slate-500 focus:outline-none"
              />
            </label>
            <div className="flex gap-2">
              <motion.button
                type="submit"
                disabled={geoPending}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-fuchsia-500 px-8 py-3 font-semibold text-white shadow-lg shadow-sky-500/30 disabled:opacity-60"
              >
                {geoPending ? 'Searching…' : 'Find Daycares'}
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.form>
          <motion.div variants={fadeUp} custom={4} className="mt-4">
            <button
              type="button"
              onClick={useMyLocation}
              className="text-sm text-sky-300 underline-offset-4 hover:underline"
            >
              Use my current location
            </button>
          </motion.div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-28 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
              Featured near the Bay
            </h2>
            <p className="mt-2 text-slate-400">Hand-picked listings from our curated network.</p>
          </div>
          <Link
            to="/search"
            className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            View all results
          </Link>
        </motion.div>

        {loading ? (
          <ListingsSkeleton count={6} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((d, i) => (
              <DaycareCard
                key={d.id}
                daycare={d}
                index={i}
                bookmarked={isBookmarked(d.id)}
                onToggleBookmark={toggleBookmark}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
