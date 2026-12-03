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
  return isActive ? `${base} bg-soft font-medium text-ink` : `${base} text-mute hover:text-ink`
}

const CONTAINER = 'mx-auto w-full max-w-6xl px-5 sm:px-8'

export default function Layout() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/85 backdrop-blur">
        {/* Telefonda: üst satırda logo ve tema düğmesi, menü alt satırda. sm ve üstünde tek satır. */}
        <div className={`${CONTAINER} flex flex-wrap items-center justify-between gap-y-2 py-3`}>
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <LogoIcon />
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
            className="rounded-md border border-line p-2 text-mute hover:text-ink sm:ml-3"
            aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      <main className={`${CONTAINER} flex-1 py-12 sm:py-16`}>
        <Outlet />
      </main>

      <footer className="border-t border-line">
        <p className={`${CONTAINER} py-6 text-sm text-mute`}>Linkler tarayıcıda analiz edilir, hiçbir sunucuya gönderilmez.</p>
      </footer>
    </div>
  )
}

// Büyüteç: favicon ile aynı çizim
function LogoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4L20.5 20.5" />
    </svg>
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
