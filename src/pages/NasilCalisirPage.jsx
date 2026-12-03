import PageHeader from '../components/PageHeader.jsx'
import { Badge, Section } from '../components/ui.jsx'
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

      <div className="grid gap-8 border-t border-ink pt-6 md:grid-cols-3">
        {LAYERS.map((layer, i) => (
          <div key={layer.id}>
            <p className="text-sm text-mute">{i + 1}. katman</p>
            <h2 className="mt-1 font-semibold">{layer.title}</h2>
            <p className="mt-2 text-sm text-mute">{LAYER_DETAILS[layer.id]}</p>
          </div>
        ))}
      </div>

      <Section className="mt-14">
        <h2 className="font-semibold">Skor nasıl hesaplanır?</h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5 text-sm marker:text-mute">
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
      </Section>

      <Section className="mt-14">
        <h2 className="mb-2 font-semibold">Kurallar</h2>
        <div className="divide-y divide-line text-sm">
          {RULES.map((rule) => (
            <div key={rule.id} className="grid grid-cols-[minmax(0,1fr)_auto_2.5rem] items-baseline gap-x-4 py-3">
              <div className="min-w-0">
                <span className="block font-medium sm:inline">{rule.title}</span>
                <span className="block text-mute sm:ml-2 sm:inline">{rule.description}</span>
              </div>
              <Badge className={SEVERITY_META[rule.severity].text}>{SEVERITY_META[rule.severity].label}</Badge>
              <span className="text-right text-mute tabular-nums">+{rule.points}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section className="mt-14">
        <h2 className="font-semibold">Modelin baktığı özellikler</h2>
        <p className="mt-1 text-sm text-mute">
          Model 1. projede Python ve scikit-learn ile eğitildi, tarayıcıda çalışması için JSON'a aktarıldı.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {modelInfo.features.map((f) => (
            <span key={f} className="rounded-md bg-soft px-2.5 py-1 font-mono text-xs">
              {FEATURE_META[f]?.label ?? f}
            </span>
          ))}
        </div>
      </Section>

      <div className="mt-14 grid gap-12 md:grid-cols-2">
        <section className="border-t-2 border-ok pt-5">
          <h2 className="font-semibold">Gizlilik</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-ok">
            <li>Girdiğin linkler hiçbir sunucuya gönderilmez.</li>
            <li>Geçmiş yalnızca bu tarayıcıda tutulur.</li>
            <li>E-posta, token gibi parametre değerleri kaydedilmeden gizlenir.</li>
            <li>Analiz edilen linkler hiçbir yerde tıklanabilir değildir.</li>
          </ul>
        </section>
        <section className="border-t-2 border-warn pt-5">
          <h2 className="font-semibold">Sınırlar</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-warn">
            <li>Kısa, tiresiz ve HTTPS kullanan phishing linkleri gözden kaçabilir.</li>
            <li>Kısaltılmış linklerin (bit.ly) gerçek hedefi görülemez, bu yüzden en az şüpheli sayılır.</li>
            <li>Model uzun ve karmaşık adresleri phishing'e benzetebilir, bazı gerçek siteler şüpheli çıkabilir.</li>
            <li>Google Docs gibi paylaşım servislerindeki phishing sayfaları adresten anlaşılamayabilir.</li>
            <li>Kara liste {formatDay(blacklistInfo.sourceDate)} tarihli, yeni phishing siteleri listede olmayabilir.</li>
            <li>Bu bir ön filtredir, tek başına güvenlik aracı değildir.</li>
          </ul>
        </section>
      </div>
    </>
  )
}
