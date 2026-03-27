import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  Star,
} from 'lucide-react'
import { getDaycare } from '../services/api'
import { useBookmarks } from '../hooks/useBookmarks'

export function DetailPage() {
  const { id } = useParams()
  const { toggleBookmark, isBookmarked } = useBookmarks()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [imgIdx, setImgIdx] = useState(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!id) return
      setLoading(true)
      try {
        const d = await getDaycare(id)
        if (!cancelled) setData(d)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center text-slate-400">
        Loading…
      </div>
    )
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <p className="text-slate-400">Listing not found.</p>
        <Link to="/search" className="mt-4 inline-block text-sky-400 hover:underline">
          Back to search
        </Link>
      </div>
    )
  }

  const images = data.images?.length ? data.images : []
  const typeLabel = data.type === 'home' ? 'Home daycare' : 'Business / center'

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        to="/search"
        className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to results
      </Link>

      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-2xl backdrop-blur-xl">
        <div className="relative aspect-[21/9] min-h-[220px] bg-slate-900">
          {images[imgIdx] && (
            <img
              src={images[imgIdx]}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-transparent to-transparent" />
          <button
            type="button"
            onClick={() => toggleBookmark(data.id)}
            className={`absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-black/40 backdrop-blur-md ${isBookmarked(data.id) ? 'text-amber-300' : 'text-white'}`}
            aria-label="Bookmark"
          >
            <Bookmark
              className="h-6 w-6"
              fill={isBookmarked(data.id) ? 'currentColor' : 'none'}
            />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setImgIdx((i) => (i - 1 + images.length) % images.length)
                }
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>

        <div className="p-8 sm:p-10">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-[family-name:var(--font-display)] text-3xl font-bold text-white sm:text-4xl"
              >
                {data.name}
              </motion.h1>
              <p className="mt-2 flex items-center gap-2 text-slate-400">
                <MapPin className="h-4 w-4 text-sky-400" />
                {data.address}, {data.city}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 rounded-full bg-amber-500/15 px-4 py-2 text-amber-200">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <span className="text-lg font-semibold">{data.rating.toFixed(1)}</span>
              </div>
              <span className="rounded-full bg-white/10 px-4 py-1.5 text-sm text-slate-300">
                {typeLabel}
              </span>
            </div>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Price</p>
              <p className="mt-1 text-xl font-semibold text-white">
                ${Number(data.pricePerDay).toFixed(0)}
                <span className="text-sm font-normal text-slate-400"> / day</span>
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Age range</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {data.minAgeMonths}–{data.maxAgeMonths} mo
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Availability</p>
              <p className="mt-1 text-lg font-semibold capitalize text-white">
                {data.availability}
              </p>
            </div>
          </div>

          <h2 className="mb-3 text-lg font-semibold text-white">About</h2>
          <p className="leading-relaxed text-slate-300">{data.description}</p>

          <h2 className="mb-4 mt-10 text-lg font-semibold text-white">Reviews</h2>
          <ul className="space-y-4">
            {(data.reviews ?? []).map((r, i) => (
              <li
                key={`${r.author}-${i}`}
                className="rounded-2xl border border-white/10 bg-black/20 p-5"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-medium text-white">{r.author}</span>
                  <span className="text-xs text-slate-500">{r.date}</span>
                </div>
                <div className="mb-2 flex gap-0.5">
                  {Array.from({ length: r.stars }).map((_, j) => (
                    <Star
                      key={j}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-400">{r.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={`tel:+14155550100`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-fuchsia-500 px-8 py-4 font-semibold text-white shadow-lg shadow-sky-500/25 sm:flex-none"
            >
              <Phone className="h-5 w-5" />
              Contact
            </a>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${data.lat},${data.lng}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/15 px-8 py-4 font-semibold text-white hover:bg-white/10 sm:flex-none"
            >
              <MapPin className="h-5 w-5" />
              Open in Maps
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
