import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl font-semibold text-slate-300 dark:text-slate-700">404</p>
      <h1 className="mt-3 text-xl font-semibold">Bu sayfa bulunamadı</h1>
      <Link to="/" className="mt-4 inline-block text-sm text-indigo-600 hover:underline dark:text-indigo-400">
        Analiz sayfasına dön
      </Link>
    </div>
  )
}
