import { isBlacklistedHost } from './blacklist.js'
import { BRANDS, PHISHING_WORDS, SHORTENERS, USER_CONTENT_HOSTS } from './brands.js'
import { hostMatches, isIpAddress, parseHost, splitDomain } from './domain.js'
import { CHEAP_TLDS, FREE_HOSTS } from './features.js'
import { findBrandImpersonation } from './typosquat.js'

// Kural motoru: bilinen oltalama işaretlerini tek tek kontrol eder.
// Her kural bir bulgu (finding) üretir; puanlar toplanır ve 100 ile sınırlanır.

export const SEVERITY = { HIGH: 'high', MEDIUM: 'medium', LOW: 'low', INFO: 'info' }

// Kuralların listesi "Nasıl çalışır" sayfasında da gösterilir
export const RULES = [
  { id: 'kara_liste_alan_adi', title: 'Alan adı kara listede', severity: SEVERITY.HIGH, points: 30, description: 'Bu alan adında daha önce phishing adresi tespit edilmiş' },
  { id: 'marka_taklidi', title: 'Marka taklidi', severity: SEVERITY.HIGH, points: 30, description: 'Bilinen bir markaya 1–2 harf farkla benzeyen alan adı' },
  { id: 'marka_kotuye_kullanim', title: 'Marka adı kötüye kullanılıyor', severity: SEVERITY.HIGH, points: 25, description: 'Marka adı geçiyor ama alan adı markaya ait değil' },
  { id: 'ip_adresi', title: 'IP adresi', severity: SEVERITY.HIGH, points: 25, description: 'Alan adı yerine çıplak IP adresi kullanılmış' },
  { id: 'kullanici_bilgisi', title: '@ hilesi', severity: SEVERITY.HIGH, points: 25, description: '@ işaretinden önceki kısım tarayıcıda yok sayılır, asıl adres sonrasıdır' },
  { id: 'punycode', title: 'Punycode / harf taklidi', severity: SEVERITY.HIGH, points: 20, description: 'Latin harflerine benzeyen farklı alfabe karakterleri içeren alan adı' },
  { id: 'kisaltilmis', title: 'Kısaltılmış link', severity: SEVERITY.MEDIUM, points: 15, description: 'Gerçek hedef adres görülemiyor' },
  { id: 'ucuz_uzanti', title: 'Şüpheli uzantı', severity: SEVERITY.MEDIUM, points: 15, description: '.xyz, .top, .vip gibi ucuz ve sık kötüye kullanılan uzantılar' },
  { id: 'https_yok', title: 'HTTPS kullanılmıyor', severity: SEVERITY.MEDIUM, points: 10, description: 'Bağlantı şifrelenmemiş' },
  { id: 'ucretsiz_host', title: 'Ücretsiz barındırma', severity: SEVERITY.MEDIUM, points: 10, description: 'pages.dev, vercel.app gibi herkesin site açabildiği servisler' },
  { id: 'cok_tire', title: 'Çok sayıda tire', severity: SEVERITY.MEDIUM, points: 10, description: 'Alan adında 2 veya daha fazla tire' },
  { id: 'cok_alt_alan', title: 'Çok sayıda alt alan adı', severity: SEVERITY.MEDIUM, points: 10, description: 'Gerçek alan adını gizlemek için uzatılmış adres' },
  { id: 'oltalama_kelimesi', title: 'Oltalama kelimeleri', severity: SEVERITY.MEDIUM, points: 10, description: 'login, verify, giriş, şifre gibi güven ve aciliyet uyandıran kelimeler' },
  { id: 'yonlendirme', title: 'İç içe adres', severity: SEVERITY.MEDIUM, points: 10, description: 'Linkin içinde başka bir adrese yönlendirme var' },
  { id: 'standart_disi_port', title: 'Standart dışı port', severity: SEVERITY.MEDIUM, points: 10, description: 'Web siteleri normalde port numarası kullanmaz' },
  { id: 'cok_rakam', title: 'Alan adında çok rakam', severity: SEVERITY.LOW, points: 5, description: 'Rastgele üretilmiş görünen alan adı' },
  { id: 'uzun_url', title: 'Çok uzun URL', severity: SEVERITY.LOW, points: 5, description: '75 karakterden uzun adresler' },
]

const RULE_BY_ID = Object.fromEntries(RULES.map((r) => [r.id, r]))

// extra: arayüzün bulguyu URL'nin doğru parçasında göstermesi için ek bilgi (marka, kelimeler)
function finding(id, detail, extra = {}) {
  const rule = RULE_BY_ID[id]
  return { id, title: rule.title, severity: rule.severity, points: rule.points, detail, ...extra }
}

function safeDecode(text) {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

const isShortener = (hostname) => SHORTENERS.some((s) => hostMatches(hostname, s))

// Adres bir markanın kendi alan adındaysa marka adını döndürür. Herkesin içerik yükleyebildiği
// adresler (docs.google.com, amazonaws.com...) ve kısaltma servisleri (goo.gl) sayılmaz.
function officialBrandOf(hostname) {
  if (USER_CONTENT_HOSTS.some((h) => hostMatches(hostname, h)) || isShortener(hostname)) return null
  return BRANDS.find((b) => b.domains.some((d) => hostMatches(hostname, d)))?.name ?? null
}

// Yol ve parametrelerin içinde geçen başka URL'lerin alan adları ("?continue=https://mail.google.com")
function redirectTargets(pathAndQuery) {
  return [...safeDecode(pathAndQuery).matchAll(/https?:\/\/([^/?#&\s]+)/gi)].map((m) =>
    m[1].split('@').at(-1).split(':')[0].toLowerCase(),
  )
}

export function evaluateRules(url) {
  const { hostname, port, hasUserInfo, pathAndQuery } = parseHost(url)
  const domain = splitDomain(hostname)
  const isIp = isIpAddress(hostname)
  const findings = []

  if (isBlacklistedHost(hostname)) {
    findings.push(finding('kara_liste_alan_adi', `${hostname} alan adı OpenPhish listesinde yer alıyor`))
  }

  if (!isIp) {
    for (const hit of findBrandImpersonation(hostname, domain)) {
      const where = { token: hit.token, brand: hit.brand }
      findings.push(
        hit.kind === 'typo'
          ? finding('marka_taklidi', `"${hit.token}" → ${hit.brand} taklidi olabilir`, where)
          : finding('marka_kotuye_kullanim', `"${hit.token}" geçiyor ama ${domain.registrable} alan adı ${hit.brand} markasına ait değil`, where),
      )
    }
  }

  if (isIp) findings.push(finding('ip_adresi', `Adres: ${hostname}`))
  if (hasUserInfo) findings.push(finding('kullanici_bilgisi', `Asıl gidilen adres: ${hostname}`))
  if (domain.labels.some((l) => l.startsWith('xn--'))) {
    findings.push(finding('punycode', `Tarayıcıdaki gerçek adı: ${hostname}`))
  }

  if (isShortener(hostname)) findings.push(finding('kisaltilmis', `${hostname} bir kısaltma servisi`))
  if (!isIp && CHEAP_TLDS.includes(domain.labels.at(-1))) findings.push(finding('ucuz_uzanti', `.${domain.labels.at(-1)} uzantısı`))
  if (!url.startsWith('https://')) findings.push(finding('https_yok', 'Bağlantı http:// ile başlıyor'))

  const freeHost = FREE_HOSTS.find((h) => hostname.includes(h))
  if (freeHost) findings.push(finding('ucretsiz_host', `${freeHost} üzerinde yayınlanıyor`))

  const hyphens = hostname.split('-').length - 1
  if (hyphens >= 2) findings.push(finding('cok_tire', `Alan adında ${hyphens} tire var`))

  const subdomains = domain.subdomains.filter((s) => s !== 'www')
  if (!isIp && subdomains.length >= 3) findings.push(finding('cok_alt_alan', `${subdomains.length} alt alan adı: ${subdomains.join('.')}`))

  const searchable = (hostname + safeDecode(pathAndQuery)).toLowerCase()
  const words = [...new Set(PHISHING_WORDS.filter((w) => searchable.includes(w)))]
  if (words.length) findings.push(finding('oltalama_kelimesi', words.join(', '), { words }))

  const targets = redirectTargets(pathAndQuery)
  const hasRedirect = /https?:\/\/|https?%3a%2f%2f/i.test(pathAndQuery)
  if (hasRedirect) {
    findings.push(finding('yonlendirme', targets.length ? `Linkin içindeki adres: ${[...new Set(targets)].join(', ')}` : 'Yol veya parametrelerde başka bir URL geçiyor'))
  }
  if (port) findings.push(finding('standart_disi_port', `Port: ${port}`))

  const digits = (hostname.match(/\d/g) ?? []).length
  if (!isIp && digits >= 4) findings.push(finding('cok_rakam', `Alan adında ${digits} rakam var`))

  const length = [...url].length
  if (length > 75) findings.push(finding('uzun_url', `${length} karakter`))

  const score = Math.min(100, findings.reduce((sum, f) => sum + f.points, 0))
  findings.sort((a, b) => b.points - a.points)

  if (findings.length === 0) {
    findings.push({ id: 'temiz', title: 'Belirgin bir risk işareti yok', severity: SEVERITY.INFO, points: 0, detail: 'Hiçbir kural tetiklenmedi' })
  }

  // Markanın kendi alan adı mı? Link başka bir siteye yönlendiriyorsa (açık yönlendirme hilesi)
  // ya da @ hilesi varsa, alan adı kara listedeyse bu indirim uygulanmaz.
  const brand = officialBrandOf(hostname)
  const redirectsElsewhere = hasRedirect && !(targets.length > 0 && targets.every((t) => officialBrandOf(t)))
  const blacklistedHost = findings.some((f) => f.id === 'kara_liste_alan_adi')
  const officialBrand = brand && !redirectsElsewhere && !hasUserInfo && !blacklistedHost ? brand : null
  if (officialBrand) {
    findings.push({
      id: 'resmi_alan_adi',
      title: 'Markanın resmi alan adı',
      severity: SEVERITY.INFO,
      points: 0,
      detail: `${domain.registrable} ${officialBrand} markasına ait, model skoru hesaba katılmadı`,
    })
  }

  return { score, findings, hostname, registrable: domain.registrable, officialBrand }
}
