import { splitUrl } from './urlParts.js'

// Kural motorunun kullandığı alan adı yardımcıları.
// (Model özellikleri için urlParts.js kullanılır, burası yalnızca kurallar içindir.)

// "com.tr", "co.uk" gibi iki parçalı uzantılar: ikinci parça bunlardan biriyse ve
// son parça iki harfli bir ülke koduysa, kayıt edilebilir alan adı üç parçadır.
const SECOND_LEVEL = new Set(['com', 'net', 'org', 'gov', 'edu', 'co', 'ac', 'bel', 'k12', 'av', 'gen', 'web', 'biz', 'info'])

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/

// Tarayıcının URL sınıfıyla ayrıştırır (punycode dönüşümü, port, kullanıcı adı burada doğru gelir).
// Bazı bozuk adreslerde URL hata verir, o zaman elle ayrıştırırız.
export function parseHost(url) {
  try {
    const u = new URL(url)
    return {
      hostname: u.hostname.replace(/^\[|\]$/g, ''),
      port: u.port,
      hasUserInfo: u.username !== '' || u.password !== '',
      pathAndQuery: u.pathname + u.search + u.hash,
    }
  } catch {
    const { netloc, rest } = splitUrl(url)
    const afterAt = netloc.slice(netloc.lastIndexOf('@') + 1)
    const [hostname, port = ''] = afterAt.split(':')
    return { hostname: hostname.toLowerCase(), port, hasUserInfo: netloc.includes('@'), pathAndQuery: rest }
  }
}

export function isIpAddress(hostname) {
  return IPV4.test(hostname) || hostname.includes(':')
}

// ornek.giris.paypal.com.tr -> { registrable: "paypal.com.tr", suffix: ["com","tr"], subdomains: ["ornek","giris"] }
export function splitDomain(hostname) {
  const labels = hostname.split('.').filter(Boolean)
  let suffixLen = 1
  if (labels.length >= 3 && labels.at(-1).length === 2 && SECOND_LEVEL.has(labels.at(-2))) {
    suffixLen = 2
  }
  const registrableLen = Math.min(labels.length, suffixLen + 1)
  return {
    labels,
    suffix: labels.slice(-suffixLen),
    registrable: labels.slice(-registrableLen).join('.'),
    name: labels.at(-registrableLen) ?? '',
    subdomains: labels.slice(0, labels.length - registrableLen),
  }
}

export function hostMatches(hostname, domain) {
  return hostname === domain || hostname.endsWith('.' + domain)
}
