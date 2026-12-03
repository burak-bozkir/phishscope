import { useState } from 'react'
import FindingsList from '../components/FindingsList.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ScoreCard from '../components/ScoreCard.jsx'
import TreePath from '../components/TreePath.jsx'
import UrlAnatomy from '../components/UrlAnatomy.jsx'
import UrlForm from '../components/UrlForm.jsx'
import { analyzeUrl } from '../engine/analyze.js'
import { useHistory } from '../storage/HistoryContext.jsx'
import { LAYERS } from '../ui/labels.js'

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
        <div className={`mt-14 transition-opacity ${error ? 'opacity-40' : ''}`}>
          <UrlAnatomy url={result.maskedUrl} findings={result.findings} />
          <div className="mt-10 grid gap-12 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:gap-14">
            <ScoreCard result={result} />
            <div className="min-w-0 space-y-10">
              <FindingsList findings={result.findings} />
              <TreePath tree={result.tree} />
            </div>
          </div>
          {isExample && <p className="mt-8 text-sm text-mute">Örnek analizler geçmişe kaydedilmez.</p>}
        </div>
      ) : (
        <div className="mt-14 grid gap-8 border-t border-ink pt-6 sm:grid-cols-3">
          {LAYERS.map((layer, i) => (
            <div key={layer.id}>
              <p className="text-sm text-mute">{i + 1}. katman</p>
              <p className="mt-1 font-semibold">{layer.title}</p>
              <p className="mt-1 text-sm text-mute">{layer.summary}</p>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
