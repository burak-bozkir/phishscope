// Geçmişi CSV dosyasına çevirir.
//
// CSV enjeksiyonu: "=", "+", "-", "@" ile başlayan bir hücre Excel'de formül olarak çalışabilir.
// Phishing linkleri saldırgan kontrolünde olduğu için bu karakterlerle başlayan hücrelerin
// başına ' eklenir, böylece Excel onları düz metin olarak gösterir.

const FORMULA_START = /^[=+\-@\t\r]/

export function csvCell(value) {
  let text = String(value ?? '')
  if (FORMULA_START.test(text)) text = "'" + text
  return /[",\r\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

const VERDICT_LABELS = { safe: 'Güvenli', suspicious: 'Şüpheli', phishing: 'Phishing' }

export function historyToCsv(entries) {
  const header = ['Tarih', 'URL (maskelenmiş)', 'Alan adı', 'Skor', 'Kural skoru', 'Model skoru', 'Sonuç', 'Kara liste', 'Tetiklenen kurallar']
  const rows = entries.map((e) => [
    e.analyzedAt,
    e.maskedUrl,
    e.hostname,
    e.finalScore,
    e.ruleScore,
    e.modelScore,
    VERDICT_LABELS[e.verdict],
    e.blacklisted ? 'Evet' : 'Hayır',
    e.findingIds.join(' '),
  ])
  // Başa eklenen BOM, Excel'in Türkçe karakterleri doğru göstermesini sağlar
  return '﻿' + [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function downloadCsv(entries) {
  const blob = new Blob([historyToCsv(entries)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `phishscope-gecmis-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
