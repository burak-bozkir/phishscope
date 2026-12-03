import { Link } from 'react-router'
import { linkClass } from '../components/ui.jsx'

export default function NotFoundPage() {
  return (
    <div className="py-16">
      <p className="text-[clamp(5rem,12vw,8rem)] font-semibold leading-none tracking-[-0.06em] text-line">404</p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Bu sayfa bulunamadı</h1>
      <Link to="/" className={`mt-4 inline-block text-sm ${linkClass}`}>
        Analiz sayfasına dön
      </Link>
    </div>
  )
}
