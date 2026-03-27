import { motion } from 'framer-motion'

export function ListingsSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.1 }}
          className="overflow-hidden rounded-3xl border border-white/10 bg-white/5"
        >
          <div className="aspect-[16/10] bg-gradient-to-br from-slate-800 to-slate-900" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 rounded-lg bg-white/10" />
            <div className="h-3 w-full rounded bg-white/5" />
            <div className="h-3 w-4/5 rounded bg-white/5" />
          </div>
        </motion.div>
      ))}
    </div>
  )
}
