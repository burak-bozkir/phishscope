import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import { Badge, EmptyState } from '../components/ui.jsx'
import { useHistory } from '../storage/HistoryContext.jsx'
import { downloadCsv } from '../storage/csv.js'
import { BLACKLIST_LABEL, formatDate, VERDICT_META } from '../ui/labels.js'

// Telefonda hücre boşlukları daralır ki URL sütununa yer kalsın
const CELL = 'px-2 py-3 sm:px-4'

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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-64 dark:border-slate-700 dark:bg-slate-900"
            />
            <div className="flex w-full rounded-lg border border-slate-300 p-0.5 text-sm sm:w-auto dark:border-slate-700" role="group" aria-label="Sonuca göre filtrele">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`flex-1 rounded-md px-3 py-1.5 sm:flex-none ${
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
                  <th className={`${CELL} font-medium`}>URL</th>
                  <th className={`hidden w-16 ${CELL} font-medium sm:table-cell`}>Skor</th>
                  <th className={`w-36 ${CELL} font-medium`}>Sonuç</th>
                  <th className={`hidden w-36 ${CELL} font-medium sm:table-cell`}>Tarih</th>
                  <th className={`w-12 ${CELL} sm:w-14`}>
                    <span className="sr-only">İşlem</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    {/* Geçmişteki adresler bilerek tıklanamaz: phishing sitesine yanlışlıkla gidilmesin */}
                    <td className={CELL}>
                      <div className="truncate font-mono text-xs" title={e.maskedUrl}>
                        {e.maskedUrl}
                      </div>
                      {/* Telefonda tarih ve skor sütunları gizli: tarih adresin, skor sonucun altında gösterilir */}
                      <div className="mt-0.5 text-xs text-slate-500 sm:hidden">{formatDate(e.analyzedAt)}</div>
                    </td>
                    <td className={`hidden ${CELL} font-medium sm:table-cell`}>{e.finalScore}</td>
                    <td className={CELL}>
                      <Badge className={VERDICT_META[e.verdict].badge}>
                        {e.blacklisted ? BLACKLIST_LABEL : VERDICT_META[e.verdict].label}
                      </Badge>
                      <div className="mt-1 text-xs text-slate-500 sm:hidden">Skor {e.finalScore}</div>
                    </td>
                    <td className={`hidden ${CELL} text-slate-500 sm:table-cell`}>{formatDate(e.analyzedAt)}</td>
                    <td className={`${CELL} text-right`}>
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
