import { useState } from 'react'
import FindingsList from '../components/FindingsList.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ScoreCard from '../components/ScoreCard.jsx'
import TreePath from '../components/TreePath.jsx'
import UrlForm from '../components/UrlForm.jsx'
import { analyzeUrl } from '../engine/analyze.js'
import { useHistory } from '../storage/HistoryContext.jsx'

const LAYERS = [
  { title: 'Kara liste', text: 'OpenPhish listesindeki bilinen phishing adresleri' },
  { title: 'Kurallar', text: 'IP adresi, marka taklidi, şüpheli uzantı gibi işaretler' },
  { title: 'Makine öğrenmesi', text: 'Gerçek phishing ve güvenli linklerle eğitilmiş karar ağacı' },
]

export default function AnalizPage() {
  const { addResult } = useHistory()
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [isExample, setIsExample] = useState(false)

  const handleAnalyze = (input, { example = false } = {}) => {
    const analysis = analyzeUrl(input)
    if (!analysis.ok) {
      setError(analysis.message)
      return
    }
    setError(null)
    setResult(analysis)
    setIsExample(example)
    if (!example) addResult(analysis)
  }

  return (
    <>
      <PageHeader
        title="Bu link güvenli mi?"
        description="Şüphelendiğin bağlantıyı yapıştır. Analiz tamamen tarayıcında yapılır, link hiçbir sunucuya gönderilmez."
      />

      <UrlForm onAnalyze={handleAnalyze} error={error} onInputChange={() => setError(null)} />

      {result ? (
        <div className={`mt-6 grid gap-4 transition-opacity md:grid-cols-[260px_1fr] ${error ? 'opacity-40' : ''}`}>
          <ScoreCard result={result} />
          <div className="min-w-0 space-y-4">
            <FindingsList findings={result.findings} url={result.maskedUrl} />
            <TreePath tree={result.tree} />
          </div>
          {isExample && <p className="text-xs text-slate-400 md:col-span-2">Örnek analizler geçmişe kaydedilmez.</p>}
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {LAYERS.map((layer, i) => (
            <div key={layer.title} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{i + 1}. katman</p>
              <p className="mt-1 font-medium">{layer.title}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{layer.text}</p>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
