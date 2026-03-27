import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, MapPin, Bookmark } from 'lucide-react'

/**
 * @param {{
 *   daycare: import('../services/types').DaycareListItem
 *   index?: number
 *   bookmarked?: boolean
 *   onToggleBookmark?: (id: string) => void
 * }} props
 */
export function DaycareCard({
  daycare,
  index = 0,
  bookmarked = false,
  onToggleBookmark,
}) {
  const img = daycare.images?.[0]
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.45 }}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-[0_20px_60px_-30px_rgba(0,0,0,0.85)] backdrop-blur-md"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {img ? (
          <img
            src={img}
            alt=""
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-sky-600/40 to-fuchsia-600/30" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-transparent to-transparent opacity-90" />
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            onToggleBookmark?.(daycare.id)
          }}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-black/30 backdrop-blur-md transition hover:bg-black/50 ${bookmarked ? 'text-amber-300' : 'text-white/80'}`}
          aria-label={bookmarked ? 'Remove bookmark' : 'Save listing'}
        >
          <Bookmark
            className="h-5 w-5"
            fill={bookmarked ? 'currentColor' : 'none'}
          />
        </button>
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-wide text-white backdrop-blur">
            {daycare.type === 'home' ? 'Home' : 'Business'}
          </span>
          <span className="rounded-full bg-sky-500/30 px-3 py-1 text-xs font-medium text-sky-100 backdrop-blur">
            {daycare.availability}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <Link
            to={`/daycare/${daycare.id}`}
            className="font-[family-name:var(--font-display)] text-lg font-semibold leading-snug text-white transition hover:text-sky-300"
          >
            {daycare.name}
          </Link>
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-200">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold">{daycare.rating.toFixed(1)}</span>
          </div>
        </div>
        <p className="mb-4 line-clamp-2 text-sm text-slate-400">{daycare.description}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-sky-400" />
            {daycare.city}
            {daycare.distanceKm != null && (
              <span className="text-slate-400">
                · {daycare.distanceKm} km
              </span>
            )}
          </span>
          <span className="font-medium text-slate-300">
            ${Number(daycare.pricePerDay).toFixed(0)}/day
          </span>
        </div>
      </div>
    </motion.article>
  )
}
