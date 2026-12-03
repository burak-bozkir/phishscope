import { SCORE_BASIS, THRESHOLDS, WEIGHTS } from '../engine/analyze.js'
import { BLACKLIST_LABEL, formatNumber, VERDICT_META } from '../ui/labels.js'

// 0–100 ölçeği: güvenli, şüpheli ve phishing bölgeleri gerçek genişliklerinde.
// Sonucun düştüğü bölge renkli, çizgi skoru gösterir.
const ZONES = [
  { verdict: 'safe', from: 0, to: THRESHOLDS.suspicious },
  { verdict: 'suspicious', from: THRESHOLDS.suspicious, to: THRESHOLDS.phishing },
  { verdict: 'phishing', from: THRESHOLDS.phishing, to: 100 },
]

function RiskScale({ score, verdict }) {
  return (
    <div>
      <div className="relative flex h-1.5 gap-[3px]" role="img" aria-label={`Risk skoru ${score} / 100`}>
        {ZONES.map((z) => (
          <span
            key={z.verdict}
            className={`rounded-sm ${z.verdict === verdict ? VERDICT_META[z.verdict].bar : 'bg-line'}`}
            style={{ flexGrow: z.to - z.from }}
          />
        ))}
        <span
          className="absolute -top-[7px] h-5 w-0.5 -translate-x-1/2 bg-ink motion-safe:transition-[left] motion-safe:duration-500"
          style={{ left: `${score}%` }}
        />
      </div>
      <div className="relative mt-2 h-4 text-xs text-mute tabular-nums">
        <span className="absolute left-0">0 güvenli</span>
        <span className="absolute" style={{ left: `${THRESHOLDS.suspicious}%` }}>
          {THRESHOLDS.suspicious} şüpheli
        </span>
        <span className="absolute" style={{ left: `${THRESHOLDS.phishing}%` }}>
          {THRESHOLDS.phishing} phishing
        </span>
        <span className="absolute right-0">100</span>
      </div>
    </div>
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
    <div>
      <p className="text-sm text-mute">Risk skoru</p>
      <p className="mt-1 text-[clamp(5.5rem,11vw,8rem)] font-semibold leading-[0.9] tracking-[-0.06em] tabular-nums">
        {result.finalScore}
        <span className="ml-2 text-xl font-medium tracking-normal text-mute">/ 100</span>
      </p>
      <p className={`mt-4 mb-7 flex items-center gap-2 font-semibold ${meta.text}`}>
        <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
        {result.blacklisted ? BLACKLIST_LABEL : meta.label}
      </p>

      {result.blacklisted && (
        <p className="-mt-4 mb-7 text-sm text-danger">Bu adres OpenPhish kara listesinde bulundu.</p>
      )}

      <RiskScale score={result.finalScore} verdict={result.verdict} />

      <dl className="mt-7 grid grid-cols-2 border-t border-line">
        <div className="py-3.5">
          <dt className="text-sm text-mute">Kurallar</dt>
          <dd className="text-2xl font-semibold tracking-tight tabular-nums">{result.ruleScore}</dd>
        </div>
        <div className="border-l border-line py-3.5 pl-4">
          <dt className="text-sm text-mute">Model</dt>
          <dd className="text-2xl font-semibold tracking-tight tabular-nums">{result.modelScore}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-mute">{basisText(result)}</p>
    </div>
  )
}
