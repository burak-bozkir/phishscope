// Arayüzde kullanılan etiketler, renkler ve biçimlendirme yardımcıları

export const VERDICT_META = {
  phishing: {
    label: 'Phishing',
    badge: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    text: 'text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
    stroke: '#dc2626',
  },
  suspicious: {
    label: 'Şüpheli',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    text: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-400',
    stroke: '#d97706',
  },
  safe: {
    label: 'Güvenli',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    text: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    stroke: '#059669',
  },
}

export const BLACKLIST_LABEL = 'Bilinen phishing'

// Analiz katmanları. Analiz sayfası kısa özeti, "Nasıl çalışır" sayfası ayrıntılı açıklamayı gösterir.
export const LAYERS = [
  { id: 'blacklist', title: 'Kara liste', summary: 'OpenPhish listesindeki bilinen phishing adresleri' },
  { id: 'rules', title: 'Kurallar', summary: 'IP adresi, marka taklidi, şüpheli uzantı gibi işaretler' },
  { id: 'model', title: 'Makine öğrenmesi', summary: 'Gerçek phishing ve güvenli linklerle eğitilmiş karar ağacı' },
]

export const SEVERITY_META = {
  high: { label: 'Yüksek', badge: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' },
  medium: { label: 'Orta', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
  low: { label: 'Düşük', badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  info: { label: 'Bilgi', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' },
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
