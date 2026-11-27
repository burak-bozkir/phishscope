import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { analyzeUrl, THRESHOLDS, verdictFor } from '../src/engine/analyze.js'

describe('analyzeUrl', () => {
  it('geçersiz girdide hata mesajı döner', () => {
    const result = analyzeUrl('paypa1-login.xyz')
    expect(result.ok).toBe(false)
    expect(result.error).toBe('sema_yok')
    expect(result.message).toContain('https://paypa1-login.xyz')
  })

  it('sonuç beklenen alanları içerir', () => {
    const result = analyzeUrl('http://paypa1-secure.login-verify.xyz/hesap?email=ali@ornek.com')
    expect(result.ok).toBe(true)
    expect(result.verdict).toBe('phishing')
    expect(result.maskedUrl).toBe('http://paypa1-secure.login-verify.xyz/hesap?email=***')
    expect(result.tree.path.length).toBeGreaterThan(0)
    expect(result.findings.map((f) => f.id)).toContain('marka_taklidi')
  })

  it('kara listedeki adres doğrudan 100 alır', () => {
    const result = analyzeUrl('https://www.instagram-real.blogspot.com/')
    expect(result.blacklisted).toBe(true)
    expect(result.finalScore).toBe(100)
    expect(result.verdict).toBe('phishing')
  })

  it('kara liste eşleşmesi sondaki / ve # farkını yok sayar', () => {
    expect(analyzeUrl('https://www.instagram-real.blogspot.com').blacklisted).toBe(true)
    expect(analyzeUrl('https://www.instagram-real.blogspot.com/#x').blacklisted).toBe(true)
  })

  it('yüksek önemli bir bulgu varsa sonuç en az şüphelidir', () => {
    const result = analyzeUrl('https://g00gle.com/')
    expect(result.modelScore).toBeLessThan(THRESHOLDS.suspicious)
    expect(result.finalScore).toBeGreaterThanOrEqual(THRESHOLDS.suspicious)
    expect(result.verdict).toBe('suspicious')
  })

  it('bilinen güvenli adresler güvenli çıkar', () => {
    for (const url of ['https://github.com/login', 'https://www.turkiye.gov.tr/', 'https://www.garantibbva.com.tr/']) {
      expect(analyzeUrl(url).verdict).toBe('safe')
    }
  })

  it('karar eşikleri', () => {
    expect(verdictFor(0)).toBe('safe')
    expect(verdictFor(29)).toBe('safe')
    expect(verdictFor(30)).toBe('suspicious')
    expect(verdictFor(59)).toBe('suspicious')
    expect(verdictFor(60)).toBe('phishing')
  })
})

// Doğrulama adımında eşikler ayarlanırken bu test güncellenecek
describe('veri seti üzerinde genel başarı', () => {
  const rows = readFileSync('data/urls.csv', 'utf8').trim().split(/\r?\n/).slice(1).map((line) => {
    const parts = line.split(',')
    return { url: parts.slice(0, -8).join(','), label: Number(parts.at(-1)) }
  })

  it('328 URL okunur', () => {
    expect(rows).toHaveLength(328)
  })

  it('hiçbir phishing URL güvenli çıkmaz, hiçbir güvenli URL phishing çıkmaz', () => {
    const missed = rows.filter((r) => r.label === 1 && analyzeUrl(r.url).verdict === 'safe')
    const falseAlarms = rows.filter((r) => r.label === 0 && analyzeUrl(r.url).verdict === 'phishing')
    expect(missed.map((r) => r.url)).toEqual([])
    expect(falseAlarms.map((r) => r.url)).toEqual([])
  })
})
