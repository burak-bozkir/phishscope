import { describe, expect, it } from 'vitest'
import { analyzeUrl } from '../src/engine/analyze.js'
import { urlAnatomy } from '../src/ui/urlAnatomy.js'

// Analiz sonucundaki maskelenmiş URL ile parçaları üretir
function anatomy(url) {
  const result = analyzeUrl(url)
  return urlAnatomy(result.maskedUrl, result.findings)
}

const notesOf = (parts, text) => parts.find((p) => p.text === text)?.notes ?? []

describe('URL anatomisi', () => {
  it('parçalar birleşince maskelenmiş URL\'nin aynısı olur', () => {
    for (const url of [
      'http://paypa1-secure.login-verify.xyz/hesap?email=ali@ornek.com',
      'https://github.com/login',
      'https://github.com/',
      'https://ornek.com/?q=1#bolum',
      'https://kullanici:sifre@ornek.com:8443/a/b',
      'http://192.168.10.5/giris',
      'https://www.ornek.com.tr/',
    ]) {
      const result = analyzeUrl(url)
      expect(urlAnatomy(result.maskedUrl, result.findings).map((p) => p.text).join('')).toBe(result.maskedUrl)
    }
  })

  it('bulguları doğru parçaya bağlar', () => {
    const parts = anatomy('http://paypa1-secure.login-verify.xyz/hesap?email=ali@ornek.com')
    expect(parts.map((p) => p.role)).toEqual(['scheme', 'sub', 'name', 'suffix', 'path', 'query'])
    expect(notesOf(parts, 'http://')).toEqual(['HTTPS yok'])
    expect(notesOf(parts, 'paypa1-secure.')).toContain('PayPal taklidi')
    expect(notesOf(parts, 'login-verify')).toEqual(expect.arrayContaining(['tire', 'oltalama kelimesi']))
    expect(notesOf(parts, '.xyz')).toEqual(['ucuz uzantı'])
    expect(notesOf(parts, '/hesap')).toEqual(['oltalama kelimesi'])
    expect(parts.at(-1)).toMatchObject({ text: '?email=***', caption: 'değerler gizlendi', notes: [] })
  })

  it('parçanın rengi en ciddi bulguya göre belirlenir', () => {
    const parts = anatomy('http://paypa1-secure.login-verify.xyz/')
    expect(parts.find((p) => p.text === 'paypa1-secure.').severity).toBe('high')
    expect(parts.find((p) => p.text === '.xyz').severity).toBe('medium')
  })

  it('IP adresi, @ hilesi, port ve iç içe adres', () => {
    expect(notesOf(anatomy('http://192.168.10.5/giris'), '192.168.10.5')).toEqual(['IP adresi'])
    const userinfo = anatomy('https://google.com@kotu-site.example/')
    expect(userinfo[1]).toMatchObject({ role: 'userinfo', text: '***@', notes: ['@ hilesi'] })
    expect(notesOf(anatomy('https://ornek.com:8443/'), ':8443')).toEqual(['standart dışı port'])
    const redirect = anatomy('https://ornek.com/r?to=https://kotu.com')
    expect(redirect.find((p) => p.role === 'query').notes).toContain('iç içe adres')
  })

  it('kara listedeki alt alan adını işaretler', () => {
    const parts = anatomy('https://www.instagram-real.blogspot.com/')
    expect(notesOf(parts, 'instagram-real.')).toEqual(expect.arrayContaining(['kara listede', 'Meta adı']))
    expect(notesOf(parts, 'www.')).toEqual([])
  })

  it('temiz bir adreste hiçbir parça işaretlenmez', () => {
    const parts = anatomy('https://github.com/login')
    expect(parts.filter((p) => p.notes.length && !p.notes.includes('oltalama kelimesi'))).toEqual([])
    expect(anatomy('https://www.wikipedia.org/').every((p) => p.notes.length === 0)).toBe(true)
  })

  it('iki parçalı uzantıyı tek parça sayar', () => {
    const parts = anatomy('https://www.ornek.com.tr/')
    expect(parts.map((p) => p.text)).toEqual(['https://', 'www.', 'ornek', '.com.tr', '/'])
    expect(parts.at(-1).caption).toBe('')
  })
})
