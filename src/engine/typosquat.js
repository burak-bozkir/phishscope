import { BRANDS } from './brands.js'
import { hostMatches } from './domain.js'

// İki kelime arasındaki Levenshtein mesafesi: birini diğerine çevirmek için
// gereken en az harf ekleme / silme / değiştirme sayısı. ("paypa1" ile "paypal" arası 1)
export function levenshtein(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = temp
    }
  }
  return prev[b.length]
}

const ALL_KEYWORDS = new Set(BRANDS.flatMap((b) => b.keywords))

// Saldırganların harf yerine kullandığı rakam ve harf kombinasyonları: g00gle, paypa1, rnicrosoft
const LEET = { 0: 'o', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '$': 's', '@': 'a' }

function deLeet(token) {
  const base = [...token].map((ch) => LEET[ch] ?? ch).join('').replace(/rn/g, 'm').replace(/vv/g, 'w')
  // "1" hem "l" hem "i" yerine kullanılır, ikisini de deniyoruz
  return [...new Set([base.replace(/1/g, 'l'), base.replace(/1/g, 'i')])]
}

// Alan adı parçalarından karşılaştırılacak kelimeleri çıkarır.
// "secure-pay-pal.giris.com" -> ["secure", "pay", "pal", "securepaypal", "giris"]
function tokensOf(labels) {
  const tokens = new Set()
  for (const label of labels) {
    for (const part of label.split('-')) if (part.length >= 3) tokens.add(part)
    tokens.add(label.replace(/-/g, ''))
  }
  return [...tokens]
}

// Bulunan her şüpheli eşleşmeyi { brand, token, kind } olarak döndürür.
// kind: "typo"  -> markaya çok benzeyen ama farklı yazılmış kelime (paypa1, g00gle, garantl)
//       "misuse" -> marka adı birebir geçiyor ama alan adı markaya ait değil (paypal.guvenlik-xyz.com)
export function findBrandImpersonation(hostname, domainInfo) {
  const nameLabels = [...domainInfo.subdomains, domainInfo.name]
  const tokens = tokensOf(nameLabels)
  const hits = []

  for (const brand of BRANDS) {
    if (brand.domains.some((d) => hostMatches(hostname, d))) continue

    for (const keyword of brand.keywords) {
      for (const token of tokens) {
        const variants = deLeet(token)

        if (token === keyword) {
          hits.push({ brand: brand.name, token, kind: 'misuse' })
        } else if (variants.includes(keyword)) {
          hits.push({ brand: brand.name, token, kind: 'typo' })
        } else if (brand.contains && keyword.length >= 6 && variants.some((v) => v.includes(keyword))) {
          hits.push({ brand: brand.name, token, kind: 'misuse' })
        } else if (
          brand.fuzzy &&
          // Kısa kelimelerde 1 harf fark çok yanlış alarm verir ("apply" ~ "apple", "cloud" ~ "icloud")
          keyword.length >= 6 &&
          token.length >= 6 &&
          Math.abs(token.length - keyword.length) <= 2 &&
          // Kelime zaten başka bir markanın adıysa taklit sayılmaz ("akbank" ~ "halkbank")
          !ALL_KEYWORDS.has(token)
        ) {
          const limit = keyword.length >= 9 ? 2 : 1
          if (variants.some((v) => levenshtein(v, keyword) <= limit)) {
            hits.push({ brand: brand.name, token, kind: 'typo' })
          }
        }
      }
    }
  }

  // Aynı marka için tek sonuç yeter, "typo" daha güçlü işaret olduğu için önce gelir
  const byBrand = new Map()
  const rank = (hit) => (hit.kind === 'typo' ? 0 : 1)
  for (const hit of hits.sort((a, b) => rank(a) - rank(b))) {
    if (!byBrand.has(hit.brand)) byBrand.set(hit.brand, hit)
  }
  return [...byBrand.values()]
}
