import { useEffect, useState } from 'react'

const STORAGE_KEY = 'phishscope-tema'

// İlk açılışta kayıtlı tercihi, yoksa işletim sisteminin temasını kullanır.
function initialTheme() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// React çizmeden önce main.jsx'te çağrılır. Böylece koyu tema kullananlar
// sayfa açılırken bir anlığına açık temayı görmez.
export function applyInitialTheme() {
  document.documentElement.classList.toggle('dark', initialTheme() === 'dark')
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return { theme, toggleTheme }
}
