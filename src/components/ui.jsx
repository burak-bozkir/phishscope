// Birçok sayfada kullanılan küçük yapı taşları

export function Card({ className = '', children }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      {children}
    </div>
  )
}

export function Badge({ className = '', children }) {
  return <span className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{children}</span>
}

export function StatCard({ label, value, valueClass = '' }) {
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`mt-1 text-3xl font-semibold ${valueClass}`}>{value}</p>
    </div>
  )
}

export function EmptyState({ title, description, children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
