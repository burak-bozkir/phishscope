// Birçok sayfada kullanılan küçük yapı taşları.
// Tasarım dili: kutu ve gölge yerine ince çizgilerle ayrılan bölümler.

export function Section({ className = '', children }) {
  return <section className={`border-t border-ink pt-5 ${className}`}>{children}</section>
}

// Önem veya sonuç etiketi: renkli nokta ve yazı. Renk className ile verilir (ör. text-danger).
export function Badge({ className = '', children }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  )
}

export function StatCard({ label, value, valueClass = '' }) {
  return (
    <div className="border-t border-line py-4">
      <p className="text-sm text-mute">{label}</p>
      <p className={`mt-1 text-4xl font-semibold tracking-tight tabular-nums ${valueClass}`}>{value}</p>
    </div>
  )
}

export function EmptyState({ title, description, children }) {
  return (
    <div className="border-y border-line py-14 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-mute">{description}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

// Metin bağlantısı görünümü (alt çizgili). Hem <Link> hem <button> ile kullanılır.
export const linkClass = 'font-medium text-ink underline decoration-mute/40 underline-offset-4 hover:decoration-ink'
