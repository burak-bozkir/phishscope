// Arayüzde kullanılan etiketler, renkler ve biçimlendirme yardımcıları

// Renkler index.css'teki değişkenlerden gelir (danger, warn, ok), koyu temada kendiliğinden değişir
export const VERDICT_META = {
  phishing: { label: 'Phishing', text: 'text-danger', bar: 'bg-danger' },
  suspicious: { label: 'Şüpheli', text: 'text-warn', bar: 'bg-warn' },
  safe: { label: 'Güvenli', text: 'text-ok', bar: 'bg-ok' },
}

export const BLACKLIST_LABEL = 'Bilinen phishing'

// Analiz katmanları. Analiz sayfası kısa özeti, "Nasıl çalışır" sayfası ayrıntılı açıklamayı gösterir.
export const LAYERS = [
  { id: 'blacklist', title: 'Kara liste', summary: 'OpenPhish listesindeki bilinen phishing adresleri' },
  { id: 'rules', title: 'Kurallar', summary: 'IP adresi, marka taklidi, şüpheli uzantı gibi işaretler' },
  { id: 'model', title: 'Makine öğrenmesi', summary: 'Gerçek phishing ve güvenli linklerle eğitilmiş karar ağacı' },
]

export const SEVERITY_META = {
  high: { label: 'Yüksek', text: 'text-danger' },
  medium: { label: 'Orta', text: 'text-warn' },
  low: { label: 'Düşük', text: 'text-mute' },
  info: { label: 'Bilgi', text: 'text-ok' },
}

// Model özelliklerinin okunur adları. binary: değeri 0/1 olan özellikler
export const FEATURE_META = {
  url_uzunluk: { label: 'URL uzunluğu' },
  nokta_sayisi: { label: 'Nokta sayısı' },
  https_var: { label: 'HTTPS', binary: true },
  ip_iceriyor: { label: 'IP adresi', binary: true },
  at_isareti: { label: '@ işareti', binary: true },
  tire_sayisi: { label: 'Tire sayısı' },
  supheli_kelime: { label: 'Şüpheli kelime', binary: true },
  alan_uzunluk: { label: 'Alan adı uzunluğu' },
  alan_rakam: { label: 'Alan adındaki rakam' },
  alan_tire: { label: 'Alan adındaki tire' },
  ucretsiz_host: { label: 'Ücretsiz barındırma', binary: true },
  ucuz_uzanti: { label: 'Ucuz uzantı', binary: true },
}

const numberFormat = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })
const dateFormat = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short', timeStyle: 'short' })

export const formatNumber = (n) => numberFormat.format(n)
export const formatDate = (iso) => dateFormat.format(new Date(iso))
// "2026-11-10" gibi yalnızca tarih içeren değerler için (saat göstermez)
export const formatDay = (isoDate) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC' }).format(new Date(isoDate))

// Karar ağacındaki bir adımı okunur metne çevirir:
//   { feature: "alan_uzunluk", value: 28, threshold: 22.5, goesLeft: false } -> "Alan adı uzunluğu 28 > 22,5"
//   { feature: "https_var", value: 0, ... }                                -> "HTTPS: yok"
export function describeStep(step) {
  const meta = FEATURE_META[step.feature] ?? { label: step.feature }
  if (meta.binary) return `${meta.label}: ${step.value ? 'var' : 'yok'}`
  return `${meta.label} ${formatNumber(step.value)} ${step.goesLeft ? '≤' : '>'} ${formatNumber(step.threshold)}`
}
