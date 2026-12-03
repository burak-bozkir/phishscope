import { isIpAddress, splitDomain } from '../engine/domain.js'

// URL'yi ekranda gösterilecek parçalara ayırır ve her bulguyu ilgili parçaya bağlar:
//   http://paypa1-secure.login-verify.xyz/hesap?email=***
//   [http://] [paypa1-secure.] [login-verify] [.xyz] [/hesap] [?email=***]
//    HTTPS yok  PayPal taklidi   tire           ucuz uzantı
// Yalnızca görünüm içindir; skor hesabına etkisi yoktur. Maskelenmiş URL ile çalışır.

const RANK = { high: 3, medium: 2, low: 1 }
const REDIRECT = /https?:\/\/|https?%3a%2f%2f/i

function safeDecode(text) {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

function part(text, role, caption) {
  return { text, role, caption, notes: [], severity: null }
}

function addNote(p, text, severity) {
  if (!p) return
  if (!p.notes.includes(text)) p.notes.push(text)
  if (!p.severity || RANK[severity] > RANK[p.severity]) p.severity = severity
}

// "kullanici@site.com:8080" -> { userinfo: "kullanici@", host: "site.com", port: ":8080" }
function splitAuthority(authority) {
  const at = authority.lastIndexOf('@')
  const userinfo = at === -1 ? '' : authority.slice(0, at + 1)
  const hostPort = authority.slice(at + 1)
  const portMatch = hostPort.match(/:(\d*)$/)
  if (portMatch && !hostPort.startsWith('[')) {
    return { userinfo, host: hostPort.slice(0, portMatch.index), port: portMatch[0] }
  }
  const v6 = hostPort.match(/^(\[[^\]]*\])(:\d*)?$/)
  if (v6) return { userinfo, host: v6[1], port: v6[2] ?? '' }
  return { userinfo, host: hostPort, port: '' }
}

function hostParts(host) {
  const bare = host.replace(/^\[|\]$/g, '').toLowerCase()
  const labels = host.split('.')
  if (isIpAddress(bare) || labels.length < 2 || labels.some((l) => l === '')) {
    return [part(host, 'host', isIpAddress(bare) ? 'IP adresi' : 'adres')]
  }
  const { suffix, subdomains } = splitDomain(bare)
  const nameIndex = labels.length - suffix.length - 1
  return [
    ...labels.slice(0, subdomains.length).map((l) => part(l + '.', 'sub', 'alt alan adı')),
    part(labels[nameIndex], 'name', 'alan adı'),
    part('.' + labels.slice(nameIndex + 1).join('.'), 'suffix', 'uzantı'),
  ]
}

export function urlAnatomy(maskedUrl, findings) {
  const m = maskedUrl.match(/^([a-z][a-z0-9+.-]*:\/\/)?([^/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/i)
  const [, scheme = '', authority = '', path = '', query = '', fragment = ''] = m ?? []
  const { userinfo, host, port } = splitAuthority(authority)
  // Tek başına "/" etiketsiz gösterilir, ardından parametre varsa onun başına eklenir
  const slash = path === '/' ? '/' : ''

  const parts = [
    scheme && part(scheme, 'scheme', 'protokol'),
    userinfo && part(userinfo, 'userinfo', 'kullanıcı bilgisi'),
    ...hostParts(host),
    port && part(port, 'port', 'port'),
    path && (slash ? !query && !fragment && part('/', 'path', '') : part(path, 'path', 'yol')),
    query && part(slash + query, 'query', query.includes('***') ? 'değerler gizlendi' : 'parametreler'),
    fragment && part((query ? '' : slash) + fragment, 'fragment', 'parça'),
  ].filter(Boolean)

  const byRole = (role) => parts.find((p) => p.role === role)
  const labelParts = parts.filter((p) => p.role === 'sub' || p.role === 'name')
  const domainPart = byRole('name') ?? byRole('host')
  const searchable = parts.filter((p) => ['sub', 'name', 'host', 'path', 'query', 'fragment'].includes(p.role))

  for (const f of findings) {
    const s = f.severity
    switch (f.id) {
      case 'https_yok':
        addNote(byRole('scheme'), 'HTTPS yok', s)
        break
      case 'kullanici_bilgisi':
        addNote(byRole('userinfo'), '@ hilesi', s)
        break
      case 'ip_adresi':
        addNote(byRole('host'), 'IP adresi', s)
        break
      case 'marka_taklidi':
      case 'marka_kotuye_kullanim': {
        const token = f.token ?? ''
        const target = labelParts.find((p) => {
          const label = p.text.toLowerCase().replace(/\.$/, '')
          return label.includes(token) || label.replace(/-/g, '') === token
        })
        addNote(target ?? domainPart, f.id === 'marka_taklidi' ? `${f.brand} taklidi` : `${f.brand} adı`, s)
        break
      }
      case 'kara_liste_alan_adi': {
        // Kara listedeki adres genelde ücretsiz bir servisin alt alan adıdır (instagram-real.blogspot.com),
        // bu yüzden "www" dışındaki son alt alan adı işaretlenir
        const ownLabel = parts.findLast((p) => p.role === 'sub' && p.text.toLowerCase() !== 'www.')
        addNote(ownLabel ?? domainPart, 'kara listede', s)
        break
      }
      case 'kisaltilmis':
        addNote(domainPart, 'kısaltma servisi', s)
        break
      case 'ucretsiz_host':
        addNote(domainPart, 'ücretsiz barındırma', s)
        break
      case 'ucuz_uzanti':
        addNote(byRole('suffix'), 'ucuz uzantı', s)
        break
      case 'punycode': {
        const targets = labelParts.filter((p) => p.text.toLowerCase().startsWith('xn--'))
        for (const p of targets.length ? targets : [domainPart]) addNote(p, 'harf taklidi', s)
        break
      }
      case 'cok_tire':
        for (const p of labelParts.filter((p) => p.text.includes('-'))) addNote(p, 'tire', s)
        break
      case 'cok_rakam':
        for (const p of labelParts.filter((p) => /\d/.test(p.text))) addNote(p, 'rakam', s)
        break
      case 'cok_alt_alan':
        addNote(byRole('sub'), 'çok alt alan adı', s)
        break
      case 'oltalama_kelimesi':
        for (const word of f.words ?? []) {
          addNote(
            searchable.find((p) => safeDecode(p.text).toLowerCase().includes(word)),
            'oltalama kelimesi',
            s,
          )
        }
        break
      case 'yonlendirme':
        addNote(
          [byRole('path'), byRole('query'), byRole('fragment')].find((p) => p && REDIRECT.test(p.text)) ??
            byRole('query') ??
            byRole('path'),
          'iç içe adres',
          s,
        )
        break
      case 'standart_disi_port':
        addNote(byRole('port'), 'standart dışı port', s)
        break
      // uzun_url tüm adresle ilgili, bilgi notları da bir parçaya ait değil
    }
  }

  return parts
}
