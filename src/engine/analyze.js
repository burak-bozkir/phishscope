import { isBlacklistedUrl } from './blacklist.js'
import { extractFeatures } from './features.js'
import { maskUrl } from './mask.js'
import { evaluateRules, SEVERITY } from './rules.js'
import { predictTree } from './tree.js'
import { validateUrl } from './validate.js'

// Analiz motorunun tek giriş noktası. Arayüz yalnızca bu fonksiyonu çağırır.

// Değerler doğrulama adımında urls.csv'nin test bölümü ve veri setinde olmayan gerçek sitelerle
// ölçülerek seçildi (README'de "Doğrulama" bölümü). Phishing eşiği 50'ye indirilince
// accounts.google.com gibi gerçek giriş sayfaları phishing çıktığı için 60'ta bırakıldı.
export const WEIGHTS = { rules: 0.5, model: 0.5 }
export const THRESHOLDS = { suspicious: 30, phishing: 60 }

// Bu bulgulardan biri varsa sonuç kural skorunun altına ve "şüpheli"nin altına inmez.
// Kısaltılmış linkte gerçek hedef görülemediği için "güvenli" demek yanıltıcı olur.
const escalates = (f) => f.severity === SEVERITY.HIGH || f.id === 'kisaltilmis'

// Skorun nasıl hesaplandığı. Arayüz bunu kullanıcıya açıklar.
export const SCORE_BASIS = {
  blacklist: 'blacklist', // kara listedeki URL: doğrudan 100
  official: 'official', // markanın resmi alan adı: yalnızca kural skoru
  rules: 'rules', // ciddi bulgu var: ortalama, kural skorunun altına inmez
  average: 'average', // kurallar ve model ağırlıklı ortalaması
}

function combineScores(rules, modelScore, blacklisted) {
  if (blacklisted) return { finalScore: 100, scoreBasis: SCORE_BASIS.blacklist }
  // Model yalnızca URL'nin şekline bakar ve uzun giriş adreslerini phishing'e benzetir.
  // Markanın kendi alan adında bu şekil normaldir, o yüzden model hesaba katılmaz.
  if (rules.officialBrand) return { finalScore: rules.score, scoreBasis: SCORE_BASIS.official }

  const average = Math.round(rules.score * WEIGHTS.rules + modelScore * WEIGHTS.model)
  // Model "g00gle.com" ya da "edevlet-odeme-iade.com" gibi kısa adresleri güvenli bulabilir.
  // Kural açık bir kanıt bulduysa modelin düşük skoru sonucu aşağı çekmemeli.
  if (rules.findings.some(escalates)) {
    const floored = Math.max(average, rules.score, THRESHOLDS.suspicious)
    if (floored > average) return { finalScore: floored, scoreBasis: SCORE_BASIS.rules }
  }
  return { finalScore: average, scoreBasis: SCORE_BASIS.average }
}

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
  const { finalScore, scoreBasis } = combineScores(rules, modelScore, blacklisted)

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
    scoreBasis,
    officialBrand: rules.officialBrand,
    verdict: verdictFor(finalScore),
    findings: rules.findings,
    tree: { proba: tree.proba, leaf: tree.leaf, samples: tree.samples, path: tree.path },
    features,
    analyzedAt: new Date().toISOString(),
  }
}
