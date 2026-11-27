import { SCORE_BASIS, THRESHOLDS, WEIGHTS } from '../engine/analyze.js'
import { BLACKLIST_LABEL, formatNumber, VERDICT_META } from '../ui/labels.js'
import { Badge, Card } from './ui.jsx'

// Yarım daire risk göstergesi. pathLength="100" sayesinde skor doğrudan yay uzunluğu olur.
function RiskGauge({ score, color }) {
  return (
    <svg viewBox="0 0 120 72" className="mx-auto mt-2 w-48" role="img" aria-label={`Risk skoru ${score} / 100`}>
      <path d="M10 64 A50 50 0 0 1 110 64" fill="none" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="10" strokeLinecap="round" />
      <path
        d="M10 64 A50 50 0 0 1 110 64"
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        pathLength="100"
        strokeDasharray={`${score} 100`}
        className="transition-[stroke-dasharray] duration-500"
      />
      <text x="60" y="60" textAnchor="middle" className="fill-current text-[24px] font-semibold">
        {score}
      </text>
    </svg>
  )
}

// Skorun hangi yolla hesaplandığını tek cümleyle anlatır
function basisText(result) {
  switch (result.scoreBasis) {
    case SCORE_BASIS.blacklist:
      return 'Kara listedeki adresler doğrudan 100 alır'
    case SCORE_BASIS.official:
      return `${result.officialBrand} markasının resmi alan adı: yalnızca kural skoru kullanıldı`
    case SCORE_BASIS.rules:
      return `Bulgulardan biri nedeniyle skor kural skorunun ve ${THRESHOLDS.suspicious}'un altına inmez`
    default:
      return `Skor = kurallar × ${formatNumber(WEIGHTS.rules)} + model × ${formatNumber(WEIGHTS.model)}`
  }
}

export default function ScoreCard({ result }) {
  const meta = VERDICT_META[result.verdict]

  return (
    <Card className="text-center">
      <p className="text-sm text-slate-500 dark:text-slate-400">Risk skoru</p>
      <RiskGauge score={result.finalScore} color={meta.stroke} />
      <Badge className={`px-3 py-1 text-sm ${meta.badge}`}>{result.blacklisted ? BLACKLIST_LABEL : meta.label}</Badge>

      {result.blacklisted && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          Bu adres OpenPhish kara listesinde bulundu
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-2 text-left">
        <div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Kurallar</p>
          <p className="text-lg font-semibold">{result.ruleScore}</p>
        </div>
        <div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Model</p>
          <p className="text-lg font-semibold">{result.modelScore}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{basisText(result)}</p>
    </Card>
  )
}
