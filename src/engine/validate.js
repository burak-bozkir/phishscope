import { charLength, splitUrl } from './urlParts.js'

// 1. projedeki url_kontrol() fonksiyonunun JS karşılığı.
// Geçerliyse { url } (şema ve alan adı küçük harfe çevrilmiş), değilse { error, message } döner.

export const MAX_URL_LENGTH = 2000

const MESSAGES = {
  bos: () => 'Kontrol etmek istediğin adresi yaz.',
  uzun: () => 'Bu girdi bir web adresi için fazla uzun.',
  bosluk: () => 'Web adreslerinde boşluk olmaz, bu geçerli bir adres değil.',
  sema_yok: (input) => `Adresi http:// veya https:// ile başlat. Örnek: https://${input}`,
  gecersiz: () => 'Bu geçerli bir web adresi değil.',
  sema_desteklenmiyor: (_, scheme) => `Sadece web adresleri (http/https) kontrol edilebilir, "${scheme}" desteklenmiyor.`,
  alan_adi_yok: () => 'Adreste geçerli bir alan adı yok.',
}

function fail(error, input, extra) {
  return { error, message: MESSAGES[error](input, extra) }
}

export function validateUrl(input) {
  // Python'un str.strip() fonksiyonu gibi baştaki ve sondaki boşlukları atar
  const url = input.trim()

  if (url === '') return fail('bos', url)
  if (charLength(url) > MAX_URL_LENGTH) return fail('uzun', url)
  if (url.includes(' ')) return fail('bosluk', url)

  if (!url.includes('://')) {
    return url.includes('.') ? fail('sema_yok', url) : fail('gecersiz', url)
  }

  const { scheme, netloc } = splitUrl(url)
  const host = netloc.toLowerCase()

  if (scheme !== 'http' && scheme !== 'https') return fail('sema_desteklenmiyor', url, scheme)
  if (!host.includes('.') || host.startsWith('.') || host.endsWith('.')) return fail('alan_adi_yok', url)

  // Şemayı ve alan adını küçült: HTTPS://WWW.GOOGLE.COM -> https://www.google.com
  let normalized = scheme + url.slice(scheme.length)
  // Fonksiyon olarak veriyoruz ki alan adındaki "$" karakterleri özel desen sayılmasın
  normalized = normalized.replace(netloc, () => host)
  return { url: normalized }
}
