import data from './blacklist.json'
import { normalizeForBlacklist } from './blacklist-normalize.js'

const URLS = new Set(data.urls)
const HOSTS = new Set(data.hosts)

export const blacklistInfo = {
  source: data.source,
  sourceDate: data.sourceDate,
  urlCount: data.urls.length,
  hostCount: data.hosts.length,
}

// Adresin kendisi listede mi? (skor doğrudan 100 olur)
export function isBlacklistedUrl(url) {
  return URLS.has(normalizeForBlacklist(url))
}

// Aynı alan adında listede başka bir adres var mı? (kurallara güçlü bir bulgu olarak eklenir)
export function isBlacklistedHost(hostname) {
  return HOSTS.has(hostname)
}
