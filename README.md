# PhishScope

Bir linkin phishing (oltalama) olup olmadığını, linki açmadan ve hiçbir sunucuya göndermeden tarayıcıda analiz eden web uygulaması.

**Canlı site:** https://phishscope-c3rh.netlify.app

![Analiz sayfası](docs/ekran-goruntuleri/analiz.png)

Staj 3. hafta web projesi. 1. haftadaki [Phishing URL Tespiti](https://github.com/burak-bozkir/phishing-url-tespiti) projemde Python ile eğittiğim karar ağacı modelini tarayıcıya taşıdım ve yanına bir kural motoru ile bir blacklist ekledim.

## Özellikler

- **Üç katmanlı analiz:** blacklist, 17 kurallık kural motoru ve makine öğrenmesi modeli (karar ağacı).
- **Açıklanabilir sonuç:** URL parçalarına ayrılır ve bulgu olan parçanın altı çizilip sebebi yazılır (`paypa1` → PayPal taklidi, `.xyz` → ucuz uzantı). Her bulgu ayrı ayrı listelenir, modelin karar ağacında izlediği yol da adım adım gösterilir.
- **Marka taklidi tespiti:** 39 marka için (PayPal, Google, Türk bankaları, e-Devlet, kargo firmaları…) `paypa1`, `g00gle` gibi 1–2 harf farkla yazılmış taklitler aranır.
- **Geçmiş:** Analizler LocalStorage'da saklanır. Arama, filtreleme, silme ve CSV olarak indirme var.
- **İstatistikler:** Son 7 günün dağılımı ve en sık tetiklenen kurallar.
- **Açık ve koyu tema**

## Nasıl çalışır?

1. **Blacklist:** Link, siteye gömülü OpenPhish listesindeki 299 adresle karşılaştırılır. Birebir eşleşirse skor doğrudan 100 olur.
2. **Kurallar:** IP adresi, `@` hilesi, punycode, marka taklidi, ucuz uzantı (.xyz, .top), kısaltılmış link gibi bilinen işaretler kontrol edilir. Her kuralın puanı vardır, toplam 100 ile sınırlıdır.
3. **Model:** 1. projedeki karar ağacı (derinlik 4, 12 özellik) JSON'a aktarıldı ve tarayıcıda çalışıyor.

**Skor = kural skoru × 0,5 + model skoru × 0,5.** 30'un altı güvenli, 30–59 şüpheli, 60 ve üstü phishing sayılır.

Ek olarak üç durum var:

- **Ciddi bulgu:** Yüksek önemli bir kural ya da kısaltılmış link varsa skor kural skorunun ve 30'un altına inmez. Model `edevlet-odeme-iade.com` gibi kısa adresleri güvenli bulabiliyor; açık bir kanıt varsa modelin düşük skoru sonucu aşağı çekmemeli.
- **Markanın resmi alan adı:** `accounts.google.com` gibi adreslerde model hesaba katılmaz. Model uzun giriş adreslerini phishing'e benzetiyor, oysa bu şekil markanın kendi sitesinde normal. Bu istisna şu durumlarda uygulanmaz:
  - Link başka bir siteye yönlendiriyorsa (açık yönlendirme hilesi).
  - Adres herkesin dosya yükleyebildiği bir servisse (`docs.google.com`, `amazonaws.com`).
  - Adres bir kısaltma servisiyse (`goo.gl`).
- **Blacklist:** Blacklist'teki adresler doğrudan 100 alır.

Skor kartı her sonuçta skorun bu yollardan hangisiyle hesaplandığını yazar.

## Doğrulama

Model JavaScript'e taşındıktan sonra Python ile aynı sonucu veriyor mu, skor ayarları doğru mu, bunları test ederek kontrol ettim.

**Python ile birebir aynı mı?** `scripts/model_export.py`, Python'un 340 URL için çıkardığı özellikleri ve olasılıkları bir dosyaya yazıyor. `tests/parity.test.js` JavaScript'in aynı URL'lerde aynı sonucu verdiğini kontrol ediyor. 340 URL'nin hepsinde sonuç aynı.

**Blacklist testi kendi kendini doğruluyordu.** Veri setindeki 160 phishing URL'nin hepsi OpenPhish listesinde de var. Blacklist açıkken hepsi zaten 100 aldığı için kural ve modelin gerçek başarısı görünmüyordu. `tests/validation.test.js` blacklist'i kapatıyor ve modeli yalnızca eğitimde görmediği 82 URL'de ölçüyor:

| Test bölümü (blacklist kapalı) | Güvenli | Şüpheli | Phishing |
|---|---|---|---|
| 40 phishing URL | 5 | 19 | 16 |
| 42 güvenli URL | 39 | 3 | 0 |

- Hiçbir güvenli URL phishing çıkmıyor.
- Phishing URL'lerin 35/40'ı yakalanıyor (şüpheli veya phishing).
- Gözden kaçan 5 URL `pbbn2etv.mwyry.com` gibi rastgele görünen alan adları. Bunlar adresin şeklinden anlaşılamıyor.

**Phishing eşiği neden 50 değil?** Veri setine bakınca eşiği 60'tan 50'ye indirmek çok daha iyi görünüyordu: blacklist kapalıyken "phishing" olarak işaretlenen phishing URL sayısı 74'ten 122'ye çıkıyordu. Ama veri setinde olmayan gerçek sitelerle denediğimde `accounts.google.com` giriş sayfası phishing çıktı, Microsoft girişi de 58 aldı. Eşik 60'ta kaldı. Bu gerçek siteler artık testte, eşik yanlışlıkla düşürülürse test kırılıyor.

**Bilerek düzeltmediğim şey:** Veri setindeki 168 güvenli siteden 9'u (turkishairlines.com, stackoverflow.com…) "şüpheli" çıkıyor. Hepsini model tetikliyor, kurallar bir şey bulmuyor. Bunları düzeltmenin tek yolu o siteleri koda yazmak olurdu; bu da sonucu veri setine göre ayarlamak demek.

Toplam 802 test var. Netlify her yayından önce testleri çalıştırıyor, bir test kırılırsa site güncellenmiyor.

## Güvenlik önlemleri

Bir güvenlik aracının kendisi de güvenli olmalı, bu yüzden şunlara dikkat ettim:

- **Link hiçbir yere gönderilmez:** Analiz tamamen tarayıcıda yapılıyor. CSP'de `connect-src 'none'` var; sayfa kendi istese bile dışarıya istek atamıyor.
- **Sıkı Content Security Policy:** `default-src 'none'`, yalnızca sitenin kendi script, stil ve font dosyaları yüklenebiliyor. Fontlar bile Google Fonts yerine siteyle birlikte sunuluyor.
- **Diğer güvenlik başlıkları:** `X-Frame-Options: DENY` (clickjacking), `Referrer-Policy: no-referrer`, HSTS, `Permissions-Policy`, COOP/CORP.
- **securityheaders.com notu: A+**

  ![securityheaders.com sonucu](docs/ekran-goruntuleri/securityheaders.png)

- **Analiz edilen linkler tıklanamaz:** Geçmişte ve sonuç ekranında linkler düz metin olarak gösteriliyor, yanlışlıkla açılamıyor.
- **Geçmişte gizlilik:** Parametre değerleri (`?email=***`, `?tc=***`), `kullanıcı:şifre@` bilgisi ve yoldaki e-posta adresleri kaydedilmeden önce gizleniyor.
- **LocalStorage doğrulaması:** Geçmiş okunurken her kayıt kontrol ediliyor. Elle bozulmuş ya da beklenmeyen veriler atlanıyor.
- **CSV formül enjeksiyonu koruması:** `=`, `+`, `-`, `@` ile başlayan hücrelerin başına `'` ekleniyor. Excel'de açılan dosyada formül çalışmıyor.
- **Bağımlılıklar:** `npm audit` 0 açık buldu. Tarayıcıya giden kodda yalnızca 12 paket var (React, React Router, fontlar). Dependabot paketleri haftalık kontrol ediyor, CodeQL kodu tarıyor.

## Teknolojiler

| | |
|---|---|
| Arayüz | React 19, React Router 8 |
| Derleme | Vite 8 |
| Stil | Tailwind CSS 4 |
| Test | Vitest |
| Lint | oxlint |
| Model | Python, scikit-learn (1. projede eğitildi, JSON'a aktarıldı) |
| Yayın | Netlify |
| Veri | LocalStorage |

## Kurulum

Node.js 24 gerekir.

```bash
git clone https://github.com/burak-bozkir/phishscope.git
cd phishscope
npm install
npm run dev
```

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu (http://localhost:5173) |
| `npm test` | Testleri çalıştırır |
| `npm run build` | Yayın için `dist/` klasörünü oluşturur |
| `npm run preview` | Build'i Netlify'daki güvenlik başlıklarıyla yerelde açar |
| `npm run lint` | Kod kontrolü |
| `npm run data:blacklist` | `data/openphish_feed.txt` dosyasından blacklist'i yeniden üretir |
| `npm run data:model` | Modeli yeniden eğitip dışa aktarır (Python, pandas ve scikit-learn gerekir) |

## Proje yapısı

```
src/
  engine/        Analiz motoru (arayüzden bağımsız, saf JavaScript)
    analyze.js     Tek giriş noktası: katmanları birleştirir, skoru hesaplar
    rules.js       Kural motoru
    tree.js        Karar ağacı (model.json'u okur)
    features.js    Modelin 12 özelliği (Python'daki kodun karşılığı)
    typosquat.js   Marka taklidi tespiti
    mask.js        Geçmiş için URL gizleme
  storage/       LocalStorage, geçmiş ve CSV
  pages/         4 sayfa: Analiz, Geçmiş, İstatistikler, Nasıl çalışır
  components/    Ortak arayüz parçaları
  ui/            Etiketler, renkler ve URL'yi parçalarına ayıran urlAnatomy.js
scripts/         Modeli ve blacklist'i üreten scriptler
tests/           Vitest testleri
public/          Netlify ayarları (_headers, _redirects)
```

## Yapay zekâ kullanımı

Projeyi geliştirirken Claude Code'u (Anthropic) kullandım. Neyi nasıl kullandığımı aşamalara göre yazdım.

**1. Fikir ve planlama.** 1. haftadaki Phishing URL Tespiti projeme bir web arayüzü yapmak istedim. Staj yönergesini ve o projeyi verdikten sonra yapay zekâ bana soru soru plan çıkardı. Kararları ben verdim; yapay zekâ seçenekleri ve artı/eksilerini anlattı. Örneğin:
- Kurallar ile model ayrı gösterilsin ve ortalaması alınsın.
- Blacklist'te birebir eşleşme 100 puan alsın.
- Dış API kullanılmasın.
- Geçmişte URL'ler maskelensin.
- `https://` olmadan girilen adresler reddedilsin.

**2. Tasarım.** Çalışan siteye geçmeden önce yapay zekâyla tasarım denemeleri yaptık ve projenin şu anki tasarımına bu denemeler üzerinden karar verdik.

**3. Modelin taşınması.** Python'daki karar ağacını JSON'a aktaran script ve JavaScript karşılığı yapay zekâyla yazıldı. Yapay zekânın kodu Python'la aynı sonucu veriyor mu diye güvenmek yerine ölçtüm: 340 URL'de özellikler ve olasılıklar Python ile karşılaştırılıyor.

**4. Kural motoru, arayüz ve yayın.** Kodun büyük kısmını yapay zekâ yazdı, ben inceleyip test ettim. Commit'leri kendim attım.

**5. Yapay zekânın kodunda bulduğumuz hatalar.** Testler ve denemeler sırasında şunlar çıktı ve düzeltildi:
- Marka taklidi kontrolü `akbank`'ı Halkbank taklidi, `cloud`'u iCloud taklidi sanıyordu.
- URL gizleme `kullanıcı:şifre@` olan adreslerde adresin tamamını siliyordu.
- Vite küçük font dosyalarını CSS'in içine gömüyordu ve sıkı CSP bunları engelliyordu. CSP'yi gevşetmek yerine Vite ayarı değiştirildi.
- Koyu tema seçenler sayfa açılırken bir anlığına açık temayı görüyordu.
- `g00gle.com` gibi kısa taklitler güvenli çıkıyordu, çünkü model bunları güvenli buluyordu.

**6. Doğrulama.** Yapay zekâ ayarları test ederken phishing eşiğini 60'tan 50'ye indirmeyi denedi. Veri setinde bu daha iyi görünüyordu: daha çok phishing yakalanıyordu. Ama veri setinde olmayan gerçek sitelerle denediğimizde Google'ın kendi giriş sayfası "phishing" çıktı. Bu yüzden eşik 60'ta kaldı ve bu gerçek siteler teste eklendi. Ayrıntılar yukarıdaki [Doğrulama](#doğrulama) bölümünde.

Çıkardığım ders: Yapay zekâ kodu hızlı yazıyor, ama doğru olduğunu test ve gerçek örnekler gösteriyor. Sadece veri setine bakınca doğru görünen bir ayar gerçek kullanımda yanlış çıkabiliyor.

## Sınırlar

- Kısa, tiresiz ve HTTPS kullanan phishing adresleri gözden kaçabilir. Adresin şeklinden anlaşılmayan siteler için alan adı yaşı gibi ek bilgi gerekir.
- Blacklist 10.11.2026 tarihli ve siteye gömülü. Yeni phishing siteleri listede olmayabilir.
- Kısaltılmış linklerin gerçek hedefi görülemez, bu yüzden en az şüpheli sayılırlar.
- Google Docs gibi paylaşım servislerindeki phishing sayfaları adresten anlaşılamayabilir.
- Model 246 URL ile eğitildi, küçük bir veri seti. Bazı gerçek siteler şüpheli çıkabilir.
- Bu bir ön filtre, tek başına güvenlik aracı değil.

## Kaynaklar

- Blacklist: [OpenPhish Community Feed](https://openphish.com/) (10.11.2026)
- Model ve veri seti: [phishing-url-tespiti](https://github.com/burak-bozkir/phishing-url-tespiti) (1. hafta projem)
