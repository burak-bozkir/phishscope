import { charLength, countChar, splitUrl } from './urlParts.js'

// 1. projedeki ozellik_cikar() ve alan_ozellikleri() fonksiyonlarının JS karşılığı.
// Bu dosyada yapılan her değişiklik modelin sonucunu değiştirir.
// tests/parity.test.js, buradaki sonuçların Python ile birebir aynı olduğunu kontrol eder.

export const SUSPICIOUS_WORDS = ['login', 'verify', 'secure', 'account', 'update']

export const FREE_HOSTS = ['pages.dev', 'vercel.app', 'netlify.app', 'web.app', 'firebaseapp.com',
  'github.io', 'weebly.com', 'wixsite.com', 'blogspot.com', 'glitch.me',
  'workers.dev', 'r2.dev', 'ngrok']

export const CHEAP_TLDS = ['xyz', 'top', 'shop', 'site', 'store', 'online', 'icu', 'cfd', 'sbs',
  'click', 'buzz', 'cyou', 'rest', 'bond', 'monster', 'pw', 'tk', 'ml',
  'ga', 'cf', 'gq', 'win', 'fun', 'space', 'website', 'vip', 'lol']

// Python'da \d ve isdigit() Unicode rakamlarını da sayar, \p{Nd} bunun karşılığı.
const IP_PATTERN = /\p{Nd}+\.\p{Nd}+\.\p{Nd}+\.\p{Nd}+/u
const DIGIT = /\p{Nd}/u

export function extractFeatures(url) {
  const lower = url.toLowerCase()
  const domain = splitUrl(url).netloc.toLowerCase()
  const tld = domain.split('.').at(-1)

  return {
    url_uzunluk: charLength(url),
    nokta_sayisi: countChar(url, '.'),
    https_var: url.startsWith('https') ? 1 : 0,
    ip_iceriyor: IP_PATTERN.test(url) ? 1 : 0,
    at_isareti: url.includes('@') ? 1 : 0,
    tire_sayisi: countChar(url, '-'),
    supheli_kelime: SUSPICIOUS_WORDS.some((w) => lower.includes(w)) ? 1 : 0,

    alan_uzunluk: charLength(domain),
    alan_rakam: [...domain].filter((ch) => DIGIT.test(ch)).length,
    alan_tire: countChar(domain, '-'),
    ucretsiz_host: FREE_HOSTS.some((h) => domain.includes(h)) ? 1 : 0,
    ucuz_uzanti: CHEAP_TLDS.includes(tld) ? 1 : 0,
  }
}
