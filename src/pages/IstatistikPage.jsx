import { useMemo } from 'react'
import { Link } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import { Card, EmptyState, StatCard } from '../components/ui.jsx'
import { RULES } from '../engine/rules.js'
import { useHistory } from '../storage/HistoryContext.jsx'
import { VERDICT_META } from '../ui/labels.js'

const RULE_TITLES = Object.fromEntries(RULES.map((r) => [r.id, r.title]))
const DAY_NAMES = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']
const ORDER = ['safe', 'suspicious', 'phishing']

// Yerel saate göre gün anahtarı: "2026-11-27"
function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

function lastSevenDays(entries) {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push({ key: dayKey(d), label: i === 0 ? 'Bugün' : DAY_NAMES[d.getDay()], safe: 0, suspicious: 0, phishing: 0 })
  }
  const byKey = new Map(days.map((d) => [d.key, d]))
  for (const e of entries) {
    const day = byKey.get(dayKey(new Date(e.analyzedAt)))
    if (day) day[e.verdict]++
  }
  return days
}

function topRules(entries) {
  const counts = new Map()
  for (const e of entries) {
    if (e.verdict === 'safe') continue
    for (const id of new Set(e.findingIds)) counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, count]) => ({ id, title: RULE_TITLES[id] ?? id, count }))
}

export default function IstatistikPage() {
  const { entries } = useHistory()

  const stats = useMemo(() => {
    const totals = { safe: 0, suspicious: 0, phishing: 0 }
    for (const e of entries) totals[e.verdict]++
    return { totals, week: lastSevenDays(entries), rules: topRules(entries) }
  }, [entries])

  if (entries.length === 0) {
    return (
      <>
        <PageHeader title="İstatistikler" />
        <EmptyState title="Gösterilecek veri yok" description="İstatistikler, yaptığın analizlerden hesaplanır.">
          <Link to="/" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
            Analiz yap
          </Link>
        </EmptyState>
      </>
    )
  }

  const weekMax = Math.max(1, ...stats.week.map((d) => d.safe + d.suspicious + d.phishing))
  const ruleMax = stats.rules[0]?.count ?? 1

  return (
    <>
      <PageHeader title="İstatistikler" description="Bu tarayıcıda yaptığın analizlerden hesaplanır." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Toplam analiz" value={entries.length} />
        <StatCard label="Phishing" value={stats.totals.phishing} valueClass={VERDICT_META.phishing.text} />
        <StatCard label="Şüpheli" value={stats.totals.suspicious} valueClass={VERDICT_META.suspicious.text} />
        <StatCard label="Güvenli" value={stats.totals.safe} valueClass={VERDICT_META.safe.text} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-medium">Son 7 gün</h2>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Günlük analiz sayısı ve sonuç dağılımı</p>
          <div className="flex h-44 items-end gap-3">
            {stats.week.map((day) => {
              const total = day.safe + day.suspicious + day.phishing
              return (
                <div key={day.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-xs text-slate-400">{total || ''}</span>
                  <div
                    className="flex w-full max-w-9 flex-col-reverse overflow-hidden rounded-md"
                    style={{ height: `${(total / weekMax) * 120}px` }}
                    title={`${day.label}: ${day.phishing} phishing, ${day.suspicious} şüpheli, ${day.safe} güvenli`}
                  >
                    {ORDER.map((v) => day[v] > 0 && <div key={v} className={VERDICT_META[v].bar} style={{ flex: day[v] }} />)}
                  </div>
                  <span className="text-xs text-slate-500">{day.label}</span>
                </div>
              )
            })}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-slate-500">
            {[...ORDER].reverse().map((v) => (
              <span key={v} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-sm ${VERDICT_META[v].bar}`} />
                {VERDICT_META[v].label}
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-medium">En sık tetiklenen kurallar</h2>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Şüpheli veya phishing bulunan linklerde</p>
          {stats.rules.length === 0 ? (
            <p className="text-sm text-slate-500">Henüz riskli bir link analiz edilmedi.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {stats.rules.map((r) => (
                <li key={r.id}>
                  <div className="mb-1 flex justify-between">
                    <span>{r.title}</span>
                    <span className="text-slate-500">{r.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${(r.count / ruleMax) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
