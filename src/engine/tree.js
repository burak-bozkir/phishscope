import model from './model.json'

// scikit-learn karar ağacını tarayıcıda çalıştırır.
// Kökten başlayıp her düğümde "özellik <= eşik" ise sola, değilse sağa gider; yaprağa ulaşınca
// o yapraktaki phishing olasılığını döndürür. Geçilen düğümler "karar yolu" olarak saklanır.

const nodesById = new Map(model.nodes.map((n) => [n.id, n]))

export const modelInfo = {
  features: model.features,
  maxDepth: model.maxDepth,
  testAccuracy: model.testAccuracy,
  trainingRows: model.trainingRows,
}

export function predictTree(features) {
  const path = []
  let node = nodesById.get(0)

  while (node.proba === undefined) {
    const value = features[node.feature]
    const goesLeft = value <= node.threshold
    path.push({ feature: node.feature, threshold: node.threshold, value, goesLeft })
    node = nodesById.get(goesLeft ? node.left : node.right)
  }

  return { proba: node.proba, leaf: node.id, samples: node.samples, path }
}
