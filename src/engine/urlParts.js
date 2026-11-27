// Python'daki urllib.parse.urlsplit'in scheme ve netloc kısmını taklit eder.
// Model Python'da bu sonuçlarla eğitildiği için JS'te de AYNI ayrıştırmayı yapmalıyız.
// (Tarayıcının URL sınıfı farklı davranır: kullanıcı adını ve portu hostname'den çıkarır,
//  Türkçe karakterleri punycode'a çevirir. O yüzden model özelliklerinde onu kullanmıyoruz.)

const SCHEME_CHARS = /^[A-Za-z0-9+\-.]+$/

export function splitUrl(raw) {
  // Python önce baştaki kontrol karakterlerini/boşlukları atar, \t \r \n karakterlerini siler
  // eslint-disable-next-line no-control-regex -- Python'un davranışını birebir taklit etmek için bilerek
  let url = raw.replace(/^[\u0000- ]+/, '').replace(/[\t\r\n]/g, '')
  let scheme = ''

  const i = url.indexOf(':')
  if (i > 0 && /^[A-Za-z]$/.test(url[0]) && SCHEME_CHARS.test(url.slice(0, i))) {
    scheme = url.slice(0, i).toLowerCase()
    url = url.slice(i + 1)
  }

  let netloc = ''
  let rest = url
  if (url.startsWith('//')) {
    // netloc, "//" sonrasından ilk "/", "?" veya "#" karakterine kadar sürer
    let end = url.length
    for (const ch of ['/', '?', '#']) {
      const k = url.indexOf(ch, 2)
      if (k !== -1 && k < end) end = k
    }
    netloc = url.slice(2, end)
    rest = url.slice(end)
  }

  return { scheme, netloc, rest }
}

// Python'daki len() karakter (code point) sayar, JS'teki .length ise UTF-16 birimi.
// Emoji gibi karakterlerde fark olmasın diye her yerde bunu kullanıyoruz.
export function charLength(s) {
  return [...s].length
}

export function countChar(s, ch) {
  return s.split(ch).length - 1
}
