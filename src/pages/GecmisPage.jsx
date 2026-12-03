import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import { Badge, EmptyState, linkClass } from '../components/ui.jsx'
import { useHistory } from '../storage/HistoryContext.jsx'
import { downloadCsv } from '../storage/csv.js'
import { BLACKLIST_LABEL, formatDate, VERDICT_META } from '../ui/labels.js'

// Telefonda hücre boşlukları daralır ki URL sütununa yer kalsın
const CELL = 'px-2 py-3.5 first:pl-0 last:pr-0 sm:px-4'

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
              className="rounded-lg border border-ink px-3.5 py-2 text-sm font-medium hover:bg-soft"
            >
              CSV indir
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-danger hover:border-danger"
            >
              Geçmişi temizle
            </button>
          </div>
        )}
      </PageHeader>

      {entries.length === 0 ? (
        <EmptyState title="Henüz analiz yok" description="Analiz ettiğin linkler burada listelenir.">
          <Link to="/" className={`text-sm ${linkClass}`}>
            İlk analizini yap
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Adreste ara"
              aria-label="Adreste ara"
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-base outline-none focus:border-ink sm:w-64 sm:text-sm"
            />
            <div className="flex w-full rounded-lg bg-soft p-1 text-sm sm:w-auto" role="group" aria-label="Sonuca göre filtrele">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`flex-1 rounded-md px-3 py-1.5 sm:flex-none ${
                    filter === f.id
                      ? 'bg-paper font-medium text-ink shadow-sm'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border-t border-ink">
            <table className="w-full table-fixed text-sm">
              <thead className="border-b border-line text-left text-sm text-mute">
                <tr>
                  <th className={`${CELL} font-medium`}>URL</th>
                  <th className={`hidden w-16 ${CELL} font-medium sm:table-cell`}>Skor</th>
                  <th className={`w-36 ${CELL} font-medium`}>Sonuç</th>
                  <th className={`hidden w-40 ${CELL} font-medium sm:table-cell`}>Tarih</th>
                  <th className={`w-12 ${CELL} sm:w-14`}>
                    <span className="sr-only">İşlem</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((e) => (
                  <tr key={e.id} className="hover:bg-soft">
                    {/* Geçmişteki adresler bilerek tıklanamaz: phishing sitesine yanlışlıkla gidilmesin */}
                    <td className={CELL}>
                      <div className="truncate font-mono text-[13px]" title={e.maskedUrl}>
                        {e.maskedUrl}
                      </div>
                      {/* Telefonda tarih ve skor sütunları gizli: tarih adresin, skor sonucun altında gösterilir */}
                      <div className="mt-0.5 text-xs text-mute sm:hidden">{formatDate(e.analyzedAt)}</div>
                    </td>
                    <td className={`hidden ${CELL} font-semibold tabular-nums sm:table-cell`}>{e.finalScore}</td>
                    <td className={CELL}>
                      <Badge className={VERDICT_META[e.verdict].text}>
                        {e.blacklisted ? BLACKLIST_LABEL : VERDICT_META[e.verdict].label}
                      </Badge>
                      <div className="mt-1 text-xs text-mute sm:hidden">Skor {e.finalScore}</div>
                    </td>
                    <td className={`hidden ${CELL} whitespace-nowrap text-mute tabular-nums sm:table-cell`}>{formatDate(e.analyzedAt)}</td>
                    <td className={`${CELL} text-right`}>
                      <button
                        type="button"
                        onClick={() => removeEntry(e.id)}
                        className="text-xs text-mute hover:text-danger"
                        aria-label={`${e.hostname} kaydını sil`}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 && <p className="py-10 text-center text-sm text-mute">Bu filtreye uyan analiz yok.</p>}
          </div>
          <p className="mt-3 border-t border-line pt-3 text-sm text-mute">
            {visible.length} / {entries.length} analiz gösteriliyor
          </p>
        </>
      )}
    </>
  )
}
