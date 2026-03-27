import { Link, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'

export function Layout({ children }) {
  return (
    <div className="min-h-dvh flex flex-col bg-[#050816] text-slate-100">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050816]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-2">
            <motion.span
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-fuchsia-500 text-lg font-bold text-white shadow-lg shadow-sky-500/25"
              whileHover={{ scale: 1.05, rotate: -2 }}
            >
              DK
            </motion.span>
            <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
              DayKares
            </span>
          </Link>
          <nav className="flex items-center gap-2 text-sm font-medium">
            <NavLink
              to="/search"
              className={({ isActive }) =>
                `rounded-full px-4 py-2 transition ${isActive ? 'bg-white/15 text-white' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`
              }
            >
              Search
            </NavLink>
            <NavLink
              to="/bookmarks"
              className={({ isActive }) =>
                `rounded-full px-4 py-2 transition ${isActive ? 'bg-white/15 text-white' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`
              }
            >
              Saved
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-white/10 py-10 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} DayKares — thoughtfully built for families.</p>
      </footer>
    </div>
  )
}
