import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { DaycareCard } from '../components/DaycareCard'
import { getDaycare } from '../services/api'
import { useBookmarks } from '../hooks/useBookmarks'

export function BookmarksPage() {
  const { bookmarkIds, toggleBookmark, isBookmarked } = useBookmarks()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const results = await Promise.all(
          bookmarkIds.map((id) => getDaycare(id)),
        )
        const list = results.filter(Boolean).map((d) => ({
          id: d.id,
          name: d.name,
          description: d.description,
          address: d.address,
          city: d.city,
          lat: d.lat,
          lng: d.lng,
          minAgeMonths: d.minAgeMonths,
          maxAgeMonths: d.maxAgeMonths,
          pricePerDay: d.pricePerDay,
          type: d.type,
          availability: d.availability,
          rating: d.rating,
          images: d.images,
          distanceKm: null,
        }))
        if (!cancelled) setItems(list)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [bookmarkIds])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-slate-400">
        Loading saved listings…
      </div>
    )
  }

  if (bookmarkIds.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-12 backdrop-blur-xl"
        >
          <Heart className="mx-auto mb-4 h-12 w-12 text-fuchsia-400/80" />
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-white">
            No saved listings yet
          </h1>
          <p className="mt-3 text-slate-400">
            Tap the bookmark on any card to keep favorites here — stored locally in your browser.
          </p>
          <Link
            to="/search"
            className="mt-8 inline-block rounded-2xl bg-white px-6 py-3 font-semibold text-slate-900"
          >
            Browse daycares
          </Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold text-white">
        Saved
      </h1>
      <p className="mb-10 text-slate-400">{items.length} listing(s)</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((d, i) => (
          <DaycareCard
            key={d.id}
            daycare={d}
            index={i}
            bookmarked={isBookmarked(d.id)}
            onToggleBookmark={toggleBookmark}
          />
        ))}
      </div>
    </div>
  )
}
