import { describe, expect, it } from 'vitest'
import { evaluateRules } from '../src/engine/rules.js'
import { levenshtein } from '../src/engine/typosquat.js'
import { splitDomain } from '../src/engine/domain.js'

const ids = (url) => evaluateRules(url).findings.map((f) => f.id)

describe('kural motoru', () => {
  it('temiz bir adreste kural tetiklenmez', () => {
    const result = evaluateRules('https://www.wikipedia.org/')
    expect(result.score).toBe(0)
    expect(ids('https://www.wikipedia.org/')).toEqual(['temiz'])
  })

  it.each([
    ['http://192.168.10.5/giris', 'ip_adresi'],
    ['https://google.com@kotu-site.example/', 'kullanici_bilgisi'],
    ['https://xn--gogle-0nd.com/', 'punycode'],
    ['https://bit.ly/abc', 'kisaltilmis'],
    ['https://ornek.xyz/', 'ucuz_uzanti'],
    ['http://ornek.com/', 'https_yok'],
    ['https://site.pages.dev/', 'ucretsiz_host'],
    ['https://a-b-c.com/', 'cok_tire'],
    ['https://a.b.c.ornek.com/', 'cok_alt_alan'],
    ['https://ornek.com/hesap/sifre', 'oltalama_kelimesi'],
    ['https://ornek.com/r?to=https://kotu.com', 'yonlendirme'],
    ['https://ornek.com:8443/', 'standart_disi_port'],
    ['https://a1b2c3d4.com/', 'cok_rakam'],
    ['https://ornek.com/' + 'a'.repeat(80), 'uzun_url'],
    ['https://www.roblox.com.ml/', 'kara_liste_alan_adi'],
  ])('%s → %s', (url, expected) => {
    expect(ids(url)).toContain(expected)
  })

  it('puan 100 ile sınırlanır', () => {
    const url = 'http://user@paypa1-login-secure.giris.hesap.a.xyz:8080/verify?r=https://x.com/' + 'a'.repeat(60)
    expect(evaluateRules(url).score).toBe(100)
  })

  it('Türkçe karakterli oltalama kelimesi URL kodlamasından çözülerek bulunur', () => {
    expect(ids('https://ornek.com/%C5%9Fifre')).toContain('oltalama_kelimesi')
  })
})

describe('marka taklidi', () => {
  it.each([
    ['http://paypa1.com/', 'marka_taklidi'],
    ['https://g00gle.com/', 'marka_taklidi'],
    ['https://rnicrosoft.com/', 'marka_taklidi'],
    ['https://garantl-bbva.com/', 'marka_taklidi'],
    ['https://paypal.guvenlik-merkezi.com/', 'marka_kotuye_kullanim'],
    ['https://www.instagram-real.blogspot.com/', 'marka_kotuye_kullanim'],
    ['https://mfacebookk.com.vn/', 'marka_kotuye_kullanim'],
    ['https://akbank-giris.net/', 'marka_kotuye_kullanim'],
  ])('%s → %s', (url, expected) => {
    expect(ids(url)).toContain(expected)
  })

  it.each([
    'https://www.paypal.com/signin',
    'https://accounts.google.com/',
    'https://cloud.google.com/learn',
    'https://www.akbank.com/',
    'https://www.garantibbva.com.tr/',
    'https://www.turkiye.gov.tr/',
    'https://apply.workable.com/',
    'https://s3.amazonaws.com/bucket',
  ])('gerçek veya ilgisiz alan adında uyarı yok: %s', (url) => {
    expect(ids(url)).not.toContain('marka_taklidi')
    expect(ids(url)).not.toContain('marka_kotuye_kullanim')
  })
})

describe('yardımcılar', () => {
  it('levenshtein mesafesi', () => {
    expect(levenshtein('paypal', 'paypal')).toBe(0)
    expect(levenshtein('paypa1', 'paypal')).toBe(1)
    expect(levenshtein('gogle', 'google')).toBe(1)
    expect(levenshtein('', 'abc')).toBe(3)
  })

  it('kayıt edilebilir alan adını bulur', () => {
    expect(splitDomain('giris.garanti.com.tr').registrable).toBe('garanti.com.tr')
    expect(splitDomain('a.b.ornek.com').subdomains).toEqual(['a', 'b'])
    expect(splitDomain('www.roblox.com.ml').registrable).toBe('roblox.com.ml')
  })
})
