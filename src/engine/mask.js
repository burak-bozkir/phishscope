import { splitUrl } from './urlParts.js'

// Geçmişe kaydetmeden önce URL'deki kişisel verileri gizler.
// Phishing linkleri sıkça kurbanın e-postasını veya oturum anahtarını taşır:
//   https://ornek.xyz/giris?email=ali@ornek.com&token=abc  ->  https://ornek.xyz/giris?email=***&token=***
// Analiz her zaman tam URL ile yapılır; yalnızca kaydedilen hali maskelenir.

const MASK = '***'
const EMAIL = /[^\s/@?#&=]+@[^\s/@?#&=]+\.[^\s/@?#&=]+/g

function maskParams(text) {
  return text
    .split('&')
    .map((part) => {
      if (part === '') return part
      const eq = part.indexOf('=')
      if (eq === -1) return MASK
      return part.slice(0, eq + 1) + (eq === part.length - 1 ? '' : MASK)
    })
    .join('&')
}

export function maskUrl(url) {
  const hashIndex = url.indexOf('#')
  let base = hashIndex === -1 ? url : url.slice(0, hashIndex)
  let fragment = hashIndex === -1 ? null : url.slice(hashIndex + 1)

  const queryIndex = base.indexOf('?')
  let query = queryIndex === -1 ? null : base.slice(queryIndex + 1)
  base = queryIndex === -1 ? base : base.slice(0, queryIndex)

  // base'i "https://alan.adi" ve "/yol" olarak ikiye ayır
  const { netloc, rest: path } = splitUrl(base)
  const prefixEnd = base.length - path.length
  let prefix = base.slice(0, prefixEnd)

  // Kullanıcı adı ve şifre: https://kullanici:sifre@ornek.com -> https://***@ornek.com
  if (netloc.includes('@')) {
    const masked = MASK + netloc.slice(netloc.lastIndexOf('@'))
    prefix = prefix.replace(netloc, () => masked)
  }

  // Yolun içindeki e-posta adresleri: /sifirla/ali@ornek.com
  base = prefix + path.replace(EMAIL, MASK)

  if (query !== null) query = maskParams(query)
  // "#bolum" gibi parçalar zararsızdır; "#token=..." veya e-posta içerenler gizlenir
  if (fragment !== null && (fragment.includes('=') || fragment.includes('@'))) {
    fragment = maskParams(fragment.replace(EMAIL, MASK))
  }

  return base + (query !== null ? '?' + query : '') + (fragment !== null ? '#' + fragment : '')
}
