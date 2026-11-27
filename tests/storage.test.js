import { beforeEach, describe, expect, it } from 'vitest'
import { analyzeUrl } from '../src/engine/analyze.js'
import { csvCell, historyToCsv } from '../src/storage/csv.js'
import { HISTORY_STORAGE_KEY, loadHistory, saveHistory, toHistoryEntry } from '../src/storage/history.js'

// Vitest Node ortamında çalışır, tarayıcının localStorage'ını basitçe taklit ediyoruz
const store = new Map()
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
}

describe('geçmiş kaydı', () => {
  beforeEach(() => store.clear())

  it('tam URL kaydedilmez, yalnızca maskelenmiş hali saklanır', () => {
    const entry = toHistoryEntry(analyzeUrl('https://ornek.xyz/giris?email=ali@ornek.com&token=gizli123'))
    const saved = JSON.stringify(entry)
    expect(saved).not.toContain('ali@ornek.com')
    expect(saved).not.toContain('gizli123')
    expect(entry.maskedUrl).toBe('https://ornek.xyz/giris?email=***&token=***')
  })

  it('kaydedilen geçmiş geri okunur', () => {
    const entry = toHistoryEntry(analyzeUrl('https://github.com/login'))
    saveHistory([entry])
    expect(loadHistory()).toEqual([entry])
  })

  it('bozuk veya değiştirilmiş kayıtlar atlanır', () => {
    const good = toHistoryEntry(analyzeUrl('https://github.com/login'))
    const tampered = [good, { ...good, id: 'x', finalScore: 999 }, { ...good, id: 'y', verdict: '<img onerror=x>' }, null, 'metin']
    store.set(HISTORY_STORAGE_KEY, JSON.stringify({ version: 1, entries: tampered }))
    expect(loadHistory()).toEqual([good])
  })

  it('JSON olmayan veya eski sürüm veri boş liste döner', () => {
    store.set(HISTORY_STORAGE_KEY, '{bozuk')
    expect(loadHistory()).toEqual([])
    store.set(HISTORY_STORAGE_KEY, JSON.stringify({ version: 99, entries: [] }))
    expect(loadHistory()).toEqual([])
  })
})

describe('CSV', () => {
  it.each([
    ['normal', 'normal'],
    ['=HYPERLINK("http://kotu.com")', `"'=HYPERLINK(""http://kotu.com"")"`],
    ['+1', "'+1"],
    ['-2', "'-2"],
    ['@SUM(A1)', "'@SUM(A1)"],
    ['a,b', '"a,b"'],
  ])('formül enjeksiyonuna karşı korunur: %s', (input, expected) => {
    expect(csvCell(input)).toBe(expected)
  })

  it('başlık ve satırları üretir', () => {
    const entry = toHistoryEntry(analyzeUrl('https://github.com/login'))
    const lines = historyToCsv([entry]).split('\r\n')
    expect(lines).toHaveLength(2)
    expect(lines[0].startsWith('﻿Tarih,')).toBe(true)
    expect(lines[1]).toContain('https://github.com/login')
  })
})
