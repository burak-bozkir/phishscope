// Kara liste karşılaştırması için URL'yi sadeleştirir: # sonrasını ve sondaki "/" işaretlerini atar.
// "https://ornek.com/giris/" ile "https://ornek.com/giris#a" aynı adres sayılır.
// Hem derleme betiği (Node) hem tarayıcı bu dosyayı kullanır, o yüzden JSON içe aktarmaz.
export function normalizeForBlacklist(url) {
  return url.split('#')[0].replace(/\/+$/, '')
}
