// Marka taklidi kontrolünde kullanılan markalar.
// keywords: alan adında aranacak kelimeler
// domains: markanın gerçek alan adları (bunlarda uyarı verilmez)
// fuzzy: 1-2 harf farkla yazılmış taklitler aransın mı (kısa kelimelerde yanlış alarm çok olur)
// contains: kelime başka bir kelimenin içinde geçerse de uyarı verilsin mi ("paypalsecure" gibi)

export const BRANDS = [
  // Global
  { name: 'PayPal', keywords: ['paypal'], domains: ['paypal.com', 'paypal.me', 'paypalobjects.com'], fuzzy: true, contains: true },
  { name: 'Google', keywords: ['google', 'gmail'], domains: ['google.com', 'google.com.tr', 'gmail.com', 'googleapis.com', 'googleusercontent.com', 'gstatic.com', 'goo.gl', 'g.co', 'youtube.com'], fuzzy: true, contains: true },
  { name: 'Apple', keywords: ['apple', 'icloud', 'appleid'], domains: ['apple.com', 'icloud.com', 'me.com', 'apple.news'], fuzzy: true, contains: false },
  { name: 'Microsoft', keywords: ['microsoft', 'outlook', 'office365', 'microsoftonline', 'hotmail', 'onedrive'], domains: ['microsoft.com', 'live.com', 'outlook.com', 'office.com', 'office365.com', 'microsoftonline.com', 'hotmail.com', 'onedrive.com', 'sharepoint.com', 'msn.com', 'azure.com', 'windows.net'], fuzzy: true, contains: true },
  { name: 'Amazon', keywords: ['amazon'], domains: ['amazon.com', 'amazon.com.tr', 'amazon.de', 'amazon.co.uk', 'amazonaws.com', 'media-amazon.com', 'cloudfront.net'], fuzzy: true, contains: true },
  { name: 'Netflix', keywords: ['netflix'], domains: ['netflix.com', 'nflxext.com'], fuzzy: true, contains: true },
  { name: 'Meta', keywords: ['facebook', 'instagram', 'whatsapp', 'messenger'], domains: ['facebook.com', 'fb.com', 'instagram.com', 'whatsapp.com', 'whatsapp.net', 'messenger.com', 'meta.com', 'fbcdn.net'], fuzzy: true, contains: true },
  { name: 'LinkedIn', keywords: ['linkedin'], domains: ['linkedin.com', 'lnkd.in'], fuzzy: true, contains: true },
  { name: 'Dropbox', keywords: ['dropbox'], domains: ['dropbox.com', 'dropboxusercontent.com'], fuzzy: true, contains: true },
  { name: 'Adobe', keywords: ['adobe'], domains: ['adobe.com'], fuzzy: true, contains: false },
  { name: 'Steam', keywords: ['steamcommunity', 'steampowered'], domains: ['steamcommunity.com', 'steampowered.com'], fuzzy: true, contains: true },
  { name: 'Roblox', keywords: ['roblox'], domains: ['roblox.com', 'rbxcdn.com'], fuzzy: true, contains: true },
  { name: 'Discord', keywords: ['discord'], domains: ['discord.com', 'discord.gg', 'discordapp.com', 'discordapp.net'], fuzzy: true, contains: true },
  { name: 'Binance', keywords: ['binance'], domains: ['binance.com', 'binance.tr'], fuzzy: true, contains: true },
  { name: 'Coinbase', keywords: ['coinbase'], domains: ['coinbase.com'], fuzzy: true, contains: true },
  { name: 'DHL', keywords: ['dhl'], domains: ['dhl.com', 'dhl.com.tr', 'dhl.de'], fuzzy: false, contains: false },
  { name: 'Spotify', keywords: ['spotify'], domains: ['spotify.com'], fuzzy: true, contains: true },

  // Türkiye
  { name: 'e-Devlet', keywords: ['edevlet', 'turkiye'], domains: ['turkiye.gov.tr', 'gov.tr'], fuzzy: true, contains: false },
  { name: 'Garanti BBVA', keywords: ['garanti', 'garantibbva'], domains: ['garantibbva.com.tr', 'garanti.com.tr'], fuzzy: true, contains: false },
  { name: 'Akbank', keywords: ['akbank'], domains: ['akbank.com', 'akbank.com.tr'], fuzzy: true, contains: true },
  { name: 'Ziraat Bankası', keywords: ['ziraat', 'ziraatbank'], domains: ['ziraatbank.com.tr', 'ziraat.com.tr'], fuzzy: true, contains: true },
  { name: 'İş Bankası', keywords: ['isbank', 'isbankasi'], domains: ['isbank.com.tr'], fuzzy: true, contains: false },
  { name: 'Yapı Kredi', keywords: ['yapikredi'], domains: ['yapikredi.com.tr'], fuzzy: true, contains: true },
  { name: 'Halkbank', keywords: ['halkbank'], domains: ['halkbank.com.tr'], fuzzy: true, contains: true },
  { name: 'VakıfBank', keywords: ['vakifbank'], domains: ['vakifbank.com.tr'], fuzzy: true, contains: true },
  { name: 'QNB', keywords: ['qnb', 'finansbank'], domains: ['qnb.com.tr', 'qnbfinansbank.com', 'finansbank.com.tr'], fuzzy: false, contains: false },
  { name: 'DenizBank', keywords: ['denizbank'], domains: ['denizbank.com', 'denizbank.com.tr'], fuzzy: true, contains: true },
  { name: 'Enpara', keywords: ['enpara'], domains: ['enpara.com'], fuzzy: true, contains: true },
  { name: 'Papara', keywords: ['papara'], domains: ['papara.com'], fuzzy: true, contains: true },
  { name: 'Turkcell', keywords: ['turkcell'], domains: ['turkcell.com.tr'], fuzzy: true, contains: true },
  { name: 'Vodafone', keywords: ['vodafone'], domains: ['vodafone.com.tr', 'vodafone.com'], fuzzy: true, contains: true },
  { name: 'Türk Telekom', keywords: ['turktelekom'], domains: ['turktelekom.com.tr'], fuzzy: true, contains: true },
  { name: 'PTT', keywords: ['ptt', 'pttkargo'], domains: ['ptt.gov.tr', 'pttavm.com'], fuzzy: false, contains: false },
  { name: 'Yurtiçi Kargo', keywords: ['yurtici', 'yurticikargo'], domains: ['yurticikargo.com'], fuzzy: true, contains: true },
  { name: 'Aras Kargo', keywords: ['araskargo'], domains: ['araskargo.com.tr'], fuzzy: true, contains: true },
  { name: 'MNG Kargo', keywords: ['mngkargo'], domains: ['mngkargo.com.tr'], fuzzy: true, contains: true },
  { name: 'Trendyol', keywords: ['trendyol'], domains: ['trendyol.com'], fuzzy: true, contains: true },
  { name: 'Hepsiburada', keywords: ['hepsiburada'], domains: ['hepsiburada.com'], fuzzy: true, contains: true },
  { name: 'Sahibinden', keywords: ['sahibinden'], domains: ['sahibinden.com'], fuzzy: true, contains: true },
]

// Kısaltma servisleri: gerçek hedef adres görünmez
// Markaya ait olsa da herkesin dosya ya da sayfa yükleyebildiği adresler. Saldırganlar phishing
// sayfalarını sık sık buralara koyar, bu yüzden "resmi alan adı" sayılmazlar.
export const USER_CONTENT_HOSTS = ['googleusercontent.com', 'googleapis.com', 'sites.google.com',
  'docs.google.com', 'drive.google.com', 'amazonaws.com', 'cloudfront.net', 'windows.net',
  'sharepoint.com', 'dropbox.com', 'dropboxusercontent.com', 'onedrive.live.com', 'onedrive.com']

export const SHORTENERS = ['bit.ly', 'bitly.com', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'v.gd', 'cutt.ly',
  's.id', 'rebrand.ly', 'ow.ly', 'buff.ly', 'shorturl.at', 'rb.gy', 't.ly', 'tiny.cc', 's4w.in', 'qrco.de', 'lnkd.in']

// Oltalama sayfalarında sık geçen kelimeler (1. projedeki 5 kelime + Türkçe ve ek kelimeler)
export const PHISHING_WORDS = ['login', 'verify', 'secure', 'account', 'update', 'signin', 'password',
  'confirm', 'billing', 'wallet', 'unlock', 'suspend', 'webscr',
  'giris', 'giriş', 'dogrula', 'doğrula', 'guncelle', 'güncelle', 'hesap', 'sifre', 'şifre',
  'odeme', 'ödeme', 'iade', 'hediye', 'odul', 'ödül', 'kampanya']
