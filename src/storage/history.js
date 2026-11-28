// Analiz geçmişini LocalStorage'da saklar.
//
// Güvenlik kararları:
// - Tam URL asla kaydedilmez, yalnızca maskelenmiş hali (bkz. engine/mask.js) saklanır.
// - LocalStorage'daki veri kullanıcı veya bir eklenti tarafından değiştirilebilir. Bu yüzden
//   okunan her kayıt doğrulanır, bozuk kayıtlar sessizce atlanır.

import { SEVERITY } from '../engine/rules.js'

const STORAGE_KEY = 'phishscope-gecmis'
const VERSION = 1
export const MAX_ENTRIES = 500

const VERDICTS = new Set(['safe', 'suspicious', 'phishing'])

const isScore = (n) => Number.isInteger(n) && n >= 0 && n <= 100

function isValidEntry(e) {
  return (
    e !== null &&
    typeof e === 'object' &&
    typeof e.id === 'string' &&
    typeof e.maskedUrl === 'string' &&
    typeof e.hostname === 'string' &&
    isScore(e.finalScore) &&
    isScore(e.ruleScore) &&
    isScore(e.modelScore) &&
    VERDICTS.has(e.verdict) &&
    typeof e.blacklisted === 'boolean' &&
    Array.isArray(e.findingIds) &&
    e.findingIds.every((id) => typeof id === 'string') &&
    !Number.isNaN(Date.parse(e.analyzedAt))
  )
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const data = JSON.parse(raw)
    if (data?.version !== VERSION || !Array.isArray(data.entries)) return []
    return data.entries.filter(isValidEntry)
  } catch {
    return []
  }
}

export function saveHistory(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, entries }))
    return true
  } catch {
    // Kota dolduysa veya gizli modda depolama kapalıysa uygulama çalışmaya devam eder
    return false
  }
}

// Analiz sonucundan yalnızca saklanması gereken alanları seçer
export function toHistoryEntry(result) {
  return {
    id: crypto.randomUUID(),
    maskedUrl: result.maskedUrl,
    hostname: result.hostname,
    finalScore: result.finalScore,
    ruleScore: result.ruleScore,
    modelScore: result.modelScore,
    verdict: result.verdict,
    blacklisted: result.blacklisted,
    // Bilgi notları (temiz, resmi alan adı) risk bulgusu değildir, istatistiklere girmez
    findingIds: result.findings.filter((f) => f.severity !== SEVERITY.INFO).map((f) => f.id),
    analyzedAt: result.analyzedAt,
  }
}

export const HISTORY_STORAGE_KEY = STORAGE_KEY
