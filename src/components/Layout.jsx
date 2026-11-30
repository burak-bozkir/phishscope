import { Link, NavLink, Outlet } from 'react-router'
import { useTheme } from '../hooks/useTheme.js'

const NAV_ITEMS = [
  { to: '/', label: 'Analiz', end: true },
  { to: '/gecmis', label: 'Geçmiş' },
  { to: '/istatistik', label: 'İstatistikler' },
  { to: '/nasil-calisir', label: 'Nasıl çalışır' },
]

// NavLink aktif sayfadaysa isActive=true verir, menüde vurgulamak için kullanıyoruz.
// Telefonda bağlantılar satırı eşit paylaşır, geniş ekranda yalnızca yazı kadar yer kaplar.
function navClass({ isActive }) {
  const base = 'flex-1 whitespace-nowrap rounded-md px-1 py-1.5 text-center transition-colors sm:flex-none sm:px-3'
  return isActive
    ? `${base} bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white`
    : `${base} text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800`
}

export default function Layout() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        {/* Telefonda: üst satırda logo ve tema düğmesi, menü alt satırda. sm ve üstünde tek satır. */}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-y-2 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <ShieldIcon />
            PhishScope
          </Link>
          <nav className="order-last flex w-full items-center gap-1 text-sm sm:order-none sm:ml-auto sm:w-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-md border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 sm:ml-3 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-8 text-xs text-slate-400">
        PhishScope · Linkler tarayıcıda analiz edilir, hiçbir sunucuya gönderilmez.
      </footer>
    </div>
  )
}

function ShieldIcon() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
        <circle cx="11" cy="11" r="3" />
        <path d="M13.5 13.5L16 16" />
      </svg>
    </span>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}
