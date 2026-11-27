import { describe, expect, it } from 'vitest'
import parity from './fixtures/parity.json'
import { extractFeatures } from '../src/engine/features.js'
import { predictTree } from '../src/engine/tree.js'
import { validateUrl } from '../src/engine/validate.js'

// tests/fixtures/parity.json dosyasını scripts/model_export.py üretir.
// Bu testler JS kodunun Python ile birebir aynı sonucu verdiğini doğrular.

describe('Python ile uyum: özellik çıkarma', () => {
  it.each(parity.urls.map((r) => [r.url, r]))('%s', (_, row) => {
    expect(extractFeatures(row.url)).toEqual(row.features)
  })
})

describe('Python ile uyum: karar ağacı', () => {
  it.each(parity.urls.map((r) => [r.url, r]))('%s', (_, row) => {
    const result = predictTree(extractFeatures(row.url))
    expect(result.leaf).toBe(row.leaf)
    expect(result.proba).toBeCloseTo(row.proba, 6)
  })
})

describe('Python ile uyum: URL doğrulama', () => {
  it.each(parity.validation.map((v) => [v.input.slice(0, 40), v]))('%s', (_, v) => {
    const result = validateUrl(v.input)
    expect(result.url ?? null).toBe(v.url)
    expect(result.error ?? null).toBe(v.error)
  })
})
