import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { analyzeUrl } from '../src/engine/analyze.js'
import parity from './fixtures/parity.json'

// Doğrulama: motor kara liste OLMADAN ne kadar iyi?
// Veri setindeki 160 phishing URL'nin hepsi OpenPhish listesinde de var. Kara liste açıkken
// hepsi zaten 100 alır, bu da kural ve modelin gerçek başarısını gizler. Bu dosyada kara liste
// kapatılır ve model yalnızca eğitimde görmediği "test" satırlarında ölçülür.
vi.mock('../src/engine/blacklist.js', async (importOriginal) => ({
  ...(await importOriginal()),
  isBlacklistedUrl: () => false,
  isBlacklistedHost: () => false,
}))

const labels = readFileSync('data/urls.csv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => Number(l.at(-1)))
const rows = parity.urls.slice(0, labels.length).map((r, i) => ({ url: r.url, split: r.split, label: labels[i] }))

function confusion(list) {
  const table = { phishing: { safe: 0, suspicious: 0, phishing: 0 }, safe: { safe: 0, suspicious: 0, phishing: 0 } }
  for (const r of list) table[r.label ? 'phishing' : 'safe'][analyzeUrl(r.url).verdict]++
  return table
}

describe('veri seti (kara liste kapalı)', () => {
  const test = rows.filter((r) => r.split === 'test')
  const testTable = confusion(test)
  const allTable = confusion(rows)
  console.table({
    'test: phishing URL': testTable.phishing,
    'test: güvenli URL': testTable.safe,
    'tümü: phishing URL': allTable.phishing,
    'tümü: güvenli URL': allTable.safe,
  })

  it('test bölümü 82 satır (40 phishing)', () => {
    expect(test).toHaveLength(82)
    expect(test.filter((r) => r.label === 1)).toHaveLength(40)
  })

  it('hiçbir güvenli URL phishing çıkmaz', () => {
    expect(testTable.safe.phishing).toBe(0)
    expect(allTable.safe.phishing).toBe(0)
  })

  // Ölçülen değerler. Kural ya da puan değişikliği bunları kötüleştirirse test kırılır.
  it('test bölümünde phishing URL\'lerin en az 35/40\'ı yakalanır (şüpheli veya phishing)', () => {
    expect(testTable.phishing.suspicious + testTable.phishing.phishing).toBeGreaterThanOrEqual(35)
  })

  it('güvenli URL\'lerde yanlış "şüpheli" en fazla 9/168', () => {
    expect(allTable.safe.suspicious).toBeLessThanOrEqual(9)
  })
})

// Veri setinde olmayan gerçek siteler. Phishing eşiğini 50'ye indirmek veri setinde iyi
// görünüyordu ama accounts.google.com phishing çıktı; bu liste o tür hataları yakalar.
const REAL_SITES = [
  'https://accounts.google.com/v3/signin/identifier?continue=https%3A%2F%2Fmail.google.com%2Fmail%2F&service=mail',
  'https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=abc&response_type=code',
  'https://www.paypal.com/signin',
  'https://appleid.apple.com/sign-in',
  'https://www.instagram.com/accounts/login/',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890',
  'https://store.steampowered.com/app/730/CounterStrike_2/',
  'https://giris.turkiye.gov.tr/Giris/gir',
  'https://www.turkiye.gov.tr/e-devlet-kapisi-sifre-islemleri',
  'https://internetsubesi.akbank.com/',
  'https://www.isbank.com.tr/bireysel-internet-bankaciligi',
  'https://online.turkcell.com.tr/giris',
  'https://www.binance.com/tr/login',
  'https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula',
  'https://www.hepsiburada.com/apple-iphone-15-128-gb-p-HBCV00004X9ZCH',
  'https://github.com/burak-bozkir/phishscope',
]

const PHISHING_LIKE = [
  'http://paypa1-secure.login-verify.xyz/hesap',
  'https://akbank-guvenlik-dogrulama.com/giris',
  'http://192.168.12.4/login.php',
  'https://www.google.com@evil-site.top/',
  'https://edevlet-odeme-iade.com/',
  'https://ptt-kargo-teslimat.online/takip?id=8812',
  'https://secure-apple-id.verify-account.info/',
  'https://garanti-bbva-musteri.web.app/',
  'https://xn--pple-43d.com/',
  'https://netflix-uyelik-yenile.site/login',
  'https://trendyol-hediye-ceki.click/',
  'https://bit.ly/3xYzAbC',
]

describe('veri setinde olmayan adresler', () => {
  it.each(REAL_SITES)('gerçek site güvenli çıkar: %s', (url) => {
    expect(analyzeUrl(url).verdict).toBe('safe')
  })

  it.each(PHISHING_LIKE)('phishing benzeri adres güvenli çıkmaz: %s', (url) => {
    expect(analyzeUrl(url).verdict).not.toBe('safe')
  })

  it('resmi alan adı indirimi kötüye kullanılamaz', () => {
    // Açık yönlendirme: resmi sayfa başka bir siteye gönderiyor
    expect(analyzeUrl('https://accounts.google.com/ServiceLogin?continue=https://evil.example/').scoreBasis).not.toBe('official')
    // Herkesin dosya yükleyebildiği adresler resmi sayılmaz
    expect(analyzeUrl('https://evil.s3.amazonaws.com/office365/index.html').scoreBasis).not.toBe('official')
    expect(analyzeUrl('https://docs.google.com/forms/d/e/abc/viewform').scoreBasis).not.toBe('official')
    // Markanın kısaltma servisi de hedefi gizler
    expect(analyzeUrl('https://goo.gl/abc123').verdict).toBe('suspicious')
  })
})
