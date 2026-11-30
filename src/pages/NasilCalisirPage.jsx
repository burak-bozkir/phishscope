import PageHeader from '../components/PageHeader.jsx'
import { Badge, Card } from '../components/ui.jsx'
import { THRESHOLDS, WEIGHTS } from '../engine/analyze.js'
import { blacklistInfo } from '../engine/blacklist.js'
import { RULES } from '../engine/rules.js'
import { modelInfo } from '../engine/tree.js'
import { FEATURE_META, formatDay, formatNumber, LAYERS, SEVERITY_META } from '../ui/labels.js'

// Katman adları ui/labels.js'te, burada yalnızca ayrıntılı açıklamalar var
const LAYER_DETAILS = {
  blacklist: `Link, siteye gömülü OpenPhish listesindeki ${blacklistInfo.urlCount} adresle karşılaştırılır. Eşleşme varsa skor doğrudan 100 olur.`,
  rules: `${RULES.length} kural IP adresi, punycode, marka taklidi gibi bilinen oltalama işaretlerini tek tek kontrol eder.`,
  model: `Derinliği ${modelInfo.maxDepth} olan karar ağacı ${modelInfo.features.length} özelliğe bakar. 328 URL'lik veri setinin ${modelInfo.trainingRows} URL'si ile eğitildi, kalan URL'lerdeki doğruluğu %${formatNumber(modelInfo.testAccuracy * 100)}.`,
}

export default function NasilCalisirPage() {

  return (
    <>
      <PageHeader
        title="Nasıl çalışır?"
        description="PhishScope bir linki açmadan, yalnızca yazılışına bakarak üç katmanda değerlendirir."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {LAYERS.map((layer, i) => (
          <Card key={layer.id}>
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{i + 1}. katman</span>
            <h2 className="mt-1 font-medium">{layer.title}</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{LAYER_DETAILS[layer.id]}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-4">
        <h2 className="font-medium">Skor nasıl hesaplanır?</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>
            Skor = kural skoru × {formatNumber(WEIGHTS.rules)} + model skoru × {formatNumber(WEIGHTS.model)}
          </li>
          <li>
            {THRESHOLDS.suspicious} altı güvenli, {THRESHOLDS.suspicious}–{THRESHOLDS.phishing - 1} arası şüpheli, {THRESHOLDS.phishing} ve üstü phishing
          </li>
          <li>
            Yüksek önemli bir kural ya da kısaltılmış link varsa skor kural skorunun ve {THRESHOLDS.suspicious}'un altına inmez
          </li>
          <li>
            Markanın kendi alan adında (accounts.google.com gibi) model hesaba katılmaz, yalnızca kural skoru kullanılır. Link
            başka bir siteye yönlendiriyorsa ya da herkesin dosya yükleyebildiği bir adresse (docs.google.com, amazonaws.com) bu
            uygulanmaz.
          </li>
          <li>Kara listedeki adresler doğrudan 100 alır</li>
        </ul>
      </Card>

      <Card className="mt-4">
        <h2 className="mb-3 font-medium">Kurallar</h2>
        <div className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
          {RULES.map((rule) => (
            <div key={rule.id} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <span className="block font-medium sm:inline">{rule.title}</span>
                <span className="block text-slate-500 sm:ml-2 sm:inline dark:text-slate-400">{rule.description}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-slate-400">+{rule.points}</span>
                <Badge className={SEVERITY_META[rule.severity].badge}>{SEVERITY_META[rule.severity].label}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="font-medium">Modelin baktığı özellikler</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Model 1. projede Python ve scikit-learn ile eğitildi, tarayıcıda çalışması için JSON'a aktarıldı.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {modelInfo.features.map((f) => (
            <span key={f} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs dark:bg-slate-800">
              {FEATURE_META[f]?.label ?? f}
            </span>
          ))}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
          <h2 className="font-medium text-emerald-900 dark:text-emerald-200">Gizlilik</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-800 dark:text-emerald-300">
            <li>Girdiğin linkler hiçbir sunucuya gönderilmez.</li>
            <li>Geçmiş yalnızca bu tarayıcıda tutulur.</li>
            <li>E-posta, token gibi parametre değerleri kaydedilmeden gizlenir.</li>
            <li>Analiz edilen linkler hiçbir yerde tıklanabilir değildir.</li>
          </ul>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/40">
          <h2 className="font-medium text-amber-900 dark:text-amber-200">Sınırlar</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-800 dark:text-amber-300">
            <li>Kısa, tiresiz ve HTTPS kullanan phishing linkleri gözden kaçabilir.</li>
            <li>Kısaltılmış linklerin (bit.ly) gerçek hedefi görülemez, bu yüzden en az şüpheli sayılır.</li>
            <li>Model uzun ve karmaşık adresleri phishing'e benzetebilir, bazı gerçek siteler şüpheli çıkabilir.</li>
            <li>Google Docs gibi paylaşım servislerindeki phishing sayfaları adresten anlaşılamayabilir.</li>
            <li>Kara liste {formatDay(blacklistInfo.sourceDate)} tarihli, yeni phishing siteleri listede olmayabilir.</li>
            <li>Bu bir ön filtredir, tek başına güvenlik aracı değildir.</li>
          </ul>
        </div>
      </div>
    </>
  )
}
