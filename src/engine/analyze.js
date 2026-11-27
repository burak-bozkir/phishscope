import { isBlacklistedUrl } from './blacklist.js'
import { extractFeatures } from './features.js'
import { maskUrl } from './mask.js'
import { evaluateRules } from './rules.js'
import { predictTree } from './tree.js'
import { validateUrl } from './validate.js'

// Analiz motorunun tek giriş noktası. Arayüz yalnızca bu fonksiyonu çağırır.

// Başlangıç değerleri: doğrulama adımında urls.csv üzerinde ölçülüp gerekirse değiştirilecek
export const WEIGHTS = { rules: 0.5, model: 0.5 }
export const THRESHOLDS = { suspicious: 30, phishing: 60 }

export function verdictFor(score) {
  if (score >= THRESHOLDS.phishing) return 'phishing'
  if (score >= THRESHOLDS.suspicious) return 'suspicious'
  return 'safe'
}

export function analyzeUrl(input) {
  const validation = validateUrl(input)
  if (validation.error) return { ok: false, error: validation.error, message: validation.message }

  const { url } = validation
  const features = extractFeatures(url)
  const tree = predictTree(features)
  const rules = evaluateRules(url)
  const blacklisted = isBlacklistedUrl(url)

  const modelScore = Math.round(tree.proba * 100)
  let combined = Math.round(rules.score * WEIGHTS.rules + modelScore * WEIGHTS.model)

  // Model yalnızca URL'nin şekline bakar: "g00gle.com" gibi kısa bir taklidi güvenli bulabilir.
  // Yüksek önemli bir kural tetiklendiyse sonuç en az "şüpheli" olur.
  const hasHighFinding = rules.findings.some((f) => f.severity === 'high')
  if (hasHighFinding) combined = Math.max(combined, THRESHOLDS.suspicious)

  const finalScore = blacklisted ? 100 : combined

  return {
    ok: true,
    url,
    maskedUrl: maskUrl(url),
    hostname: rules.hostname,
    registrable: rules.registrable,
    blacklisted,
    ruleScore: rules.score,
    modelScore,
    finalScore,
    verdict: verdictFor(finalScore),
    findings: rules.findings,
    tree: { proba: tree.proba, leaf: tree.leaf, samples: tree.samples, path: tree.path },
    features,
    analyzedAt: new Date().toISOString(),
  }
}
