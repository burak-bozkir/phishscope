// data/openphish_feed.txt dosyasını tarayıcının kullanacağı src/engine/blacklist.json dosyasına çevirir.
// Çalıştırma: npm run data:blacklist
//
// Liste derleme anında siteye gömülür, yani kullanıcının girdiği link hiçbir sunucuya sorulmaz.
// Phishing siteleri birkaç gün içinde kapandığı için liste zamanla eskir; bu README'de belirtilmeli.

import { readFileSync, writeFileSync } from 'node:fs'
import { SHORTENERS } from '../src/engine/brands.js'
import { normalizeForBlacklist } from '../src/engine/blacklist-normalize.js'
import { parseHost } from '../src/engine/domain.js'
import { validateUrl } from '../src/engine/validate.js'

const SOURCE = 'data/openphish_feed.txt'
const SOURCE_DATE = '2026-11-10'

const lines = readFileSync(SOURCE, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)

const urls = new Set()
const hosts = new Set()
let skipped = 0

for (const line of lines) {
  const { url } = validateUrl(line)
  if (!url) {
    skipped++
    continue
  }
  urls.add(normalizeForBlacklist(url))
  const { hostname } = parseHost(url)
  // Kısaltma servisleri herkesin kullandığı ortak adresler, alan adı düzeyinde listeye alınmaz
  if (!SHORTENERS.includes(hostname)) hosts.add(hostname)
}

const output = {
  source: 'OpenPhish Community Feed',
  sourceDate: SOURCE_DATE,
  urls: [...urls].sort(),
  hosts: [...hosts].sort(),
}

writeFileSync('src/engine/blacklist.json', JSON.stringify(output, null, 1) + '\n')
console.log(`Kara liste yazıldı: ${output.urls.length} URL, ${output.hosts.length} alan adı (${skipped} satır atlandı)`)
