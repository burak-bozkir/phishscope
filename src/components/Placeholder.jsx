// Geçici kutu: sayfaların içeriği yazılana kadar neyin geleceğini gösterir.
export default function Placeholder({ items }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-2 text-sm font-medium text-slate-500 dark:text-slate-400">Bu sayfada olacaklar</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
