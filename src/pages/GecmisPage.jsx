import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import { Badge, EmptyState } from '../components/ui.jsx'
import { useHistory } from '../storage/HistoryContext.jsx'
import { downloadCsv } from '../storage/csv.js'
import { BLACKLIST_LABEL, formatDate, VERDICT_META } from '../ui/labels.js'

const FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'phishing', label: 'Phishing' },
  { id: 'suspicious', label: 'Şüpheli' },
  { id: 'safe', label: 'Güvenli' },
]

export default function GecmisPage() {
  const { entries, removeEntry, clearHistory } = useHistory()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter(
      (e) => (filter === 'all' || e.verdict === filter) && (q === '' || e.maskedUrl.toLowerCase().includes(q)),
    )
  }, [entries, query, filter])

  const handleClear = () => {
    if (window.confirm(`${entries.length} analizin tamamı silinecek. Bu işlem geri alınamaz.`)) clearHistory()
  }

  return (
    <>
      <PageHeader
        title="Geçmiş"
        description="Analizler bu tarayıcıda saklanır. Linklerdeki parametre değerleri kaydedilmeden önce gizlenir."
      >
        {entries.length > 0 && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => downloadCsv(visible)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              CSV indir
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
            >
              Geçmişi temizle
            </button>
          </div>
        )}
      </PageHeader>

      {entries.length === 0 ? (
        <EmptyState title="Henüz analiz yok" description="Analiz ettiğin linkler burada listelenir.">
          <Link to="/" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
            İlk analizini yap
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Adreste ara"
              aria-label="Adreste ara"
              className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            <div className="flex rounded-lg border border-slate-300 p-0.5 text-sm dark:border-slate-700" role="group" aria-label="Sonuca göre filtrele">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`rounded-md px-3 py-1.5 ${
                    filter === f.id
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full table-fixed text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">URL</th>
                  <th className="w-16 px-4 py-3 font-medium">Skor</th>
                  <th className="w-36 px-4 py-3 font-medium">Sonuç</th>
                  <th className="w-36 px-4 py-3 font-medium">Tarih</th>
                  <th className="w-14 px-4 py-3">
                    <span className="sr-only">İşlem</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    {/* Geçmişteki adresler bilerek tıklanamaz: phishing sitesine yanlışlıkla gidilmesin */}
                    <td className="truncate px-4 py-3 font-mono text-xs" title={e.maskedUrl}>
                      {e.maskedUrl}
                    </td>
                    <td className="px-4 py-3 font-medium">{e.finalScore}</td>
                    <td className="px-4 py-3">
                      <Badge className={VERDICT_META[e.verdict].badge}>
                        {e.blacklisted ? BLACKLIST_LABEL : VERDICT_META[e.verdict].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(e.analyzedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeEntry(e.id)}
                        className="text-xs text-slate-400 hover:text-red-600"
                        aria-label={`${e.hostname} kaydını sil`}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">Bu filtreye uyan analiz yok.</p>}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {visible.length} / {entries.length} analiz gösteriliyor
          </p>
        </>
      )}
    </>
  )
}
