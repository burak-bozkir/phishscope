"""
1. projedeki iyileştirilmiş modeli (12 özellik, max_depth=4) aynı ayarlarla
yeniden eğitir ve tarayıcıda çalışabilmesi için JSON'a aktarır.

Ayrıca JS tarafındaki özellik çıkarma kodunun Python ile birebir aynı sonucu
verdiğini doğrulamak için bir "uyum" (parity) test dosyası üretir.

Çalıştırma (proje kök klasöründen, scikit-learn ve pandas kurulu bir Python ile):
    python scripts/model_export.py

Çıktılar:
    src/engine/model.json          tarayıcıda kullanılan karar ağacı
    tests/fixtures/parity.json     Python'un her URL için ürettiği özellikler ve olasılıklar
"""

import json
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

import pandas as pd
import sklearn
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

KOK = Path(__file__).resolve().parent.parent

# ---------------------------------------------------------------------------
# Aşağıdaki fonksiyonlar phishing_tespiti.ipynb'den DEĞİŞTİRİLMEDEN alınmıştır.
# JS karşılıkları: src/engine/features.js ve src/engine/validate.js
# ---------------------------------------------------------------------------

SUPHELI_KELIMELER = ["login", "verify", "secure", "account", "update"]


def ozellik_cikar(url):
    url_kucuk = url.lower()
    return {
        "url_uzunluk": len(url),
        "nokta_sayisi": url.count("."),
        "https_var": int(url.startswith("https")),
        "ip_iceriyor": int(bool(re.search(r"\d+\.\d+\.\d+\.\d+", url))),
        "at_isareti": int("@" in url),
        "tire_sayisi": url.count("-"),
        "supheli_kelime": int(any(k in url_kucuk for k in SUPHELI_KELIMELER)),
    }


UCRETSIZ_HOSTLAR = ["pages.dev", "vercel.app", "netlify.app", "web.app", "firebaseapp.com",
                    "github.io", "weebly.com", "wixsite.com", "blogspot.com", "glitch.me",
                    "workers.dev", "r2.dev", "ngrok"]

UCUZ_UZANTILAR = ["xyz", "top", "shop", "site", "store", "online", "icu", "cfd", "sbs",
                  "click", "buzz", "cyou", "rest", "bond", "monster", "pw", "tk", "ml",
                  "ga", "cf", "gq", "win", "fun", "space", "website", "vip", "lol"]


def alan_ozellikleri(url):
    alan = urlparse(url).netloc.lower()
    uzanti = alan.split(".")[-1]
    return {
        "alan_uzunluk": len(alan),
        "alan_rakam": sum(karakter.isdigit() for karakter in alan),
        "alan_tire": alan.count("-"),
        "ucretsiz_host": int(any(host in alan for host in UCRETSIZ_HOSTLAR)),
        "ucuz_uzanti": int(uzanti in UCUZ_UZANTILAR),
    }


def url_kontrol(girdi):
    url = girdi.strip()
    if url == "":
        return None, "bos"
    if len(url) > 2000:
        return None, "uzun"
    if " " in url:
        return None, "bosluk"
    if "://" not in url:
        if "." in url:
            return None, "sema_yok"
        return None, "gecersiz"
    parcalar = urlparse(url)
    sema = parcalar.scheme.lower()
    alan = parcalar.netloc.lower()
    if sema not in ("http", "https"):
        return None, "sema_desteklenmiyor"
    if "." not in alan or alan.startswith(".") or alan.endswith("."):
        return None, "alan_adi_yok"
    url = sema + url[len(parcalar.scheme):]
    url = url.replace(parcalar.netloc, alan, 1)
    return url, None


OZELLIKLER = ["url_uzunluk", "nokta_sayisi", "https_var", "ip_iceriyor",
              "at_isareti", "tire_sayisi", "supheli_kelime",
              "alan_uzunluk", "alan_rakam", "alan_tire", "ucretsiz_host", "ucuz_uzanti"]


def tum_ozellikler(url):
    return {**ozellik_cikar(url), **alan_ozellikleri(url)}


# ---------------------------------------------------------------------------
# Model: notebook'taki model2 ile aynı bölme ve aynı ayarlar
# ---------------------------------------------------------------------------

def egit():
    df = pd.read_csv(KOK / "data" / "urls.csv")
    X2 = pd.DataFrame([tum_ozellikler(u) for u in df["url"]], index=df.index)[OZELLIKLER]
    y = df["etiket"]

    X_train, X_test, y_train, y_test = train_test_split(
        X2, y, test_size=0.25, random_state=42, stratify=y
    )
    model = DecisionTreeClassifier(max_depth=4, random_state=42)
    model.fit(X_train, y_train)

    dogruluk = accuracy_score(y_test, model.predict(X_test))
    print(f"Test doğruluğu: %{dogruluk * 100:.1f} (notebook'ta %90.2 idi)")
    if round(dogruluk * 100, 1) != 90.2:
        sys.exit("HATA: Doğruluk notebook ile aynı değil, model farklı eğitilmiş olabilir.")
    return df, model, dogruluk, set(X_test.index)


def agaci_aktar(model, dogruluk):
    t = model.tree_
    dugumler = []
    for i in range(t.node_count):
        yaprak = t.children_left[i] == -1
        deger = t.value[i][0]
        toplam = float(deger.sum())
        dugum = {"id": i, "samples": int(t.n_node_samples[i])}
        if yaprak:
            dugum["proba"] = round(float(deger[1]) / toplam, 6)   # phishing olasılığı
        else:
            dugum["feature"] = OZELLIKLER[t.feature[i]]
            dugum["threshold"] = float(t.threshold[i])
            dugum["left"] = int(t.children_left[i])    # özellik <= eşik
            dugum["right"] = int(t.children_right[i])  # özellik > eşik
        dugumler.append(dugum)

    return {
        "type": "DecisionTreeClassifier",
        "maxDepth": 4,
        "features": OZELLIKLER,
        "testAccuracy": round(dogruluk, 4),
        "trainingRows": int(model.tree_.n_node_samples[0]),
        "sklearnVersion": sklearn.__version__,
        "nodes": dugumler,
    }


# Veri setinde olmayan, kenar durumları zorlayan örnekler
EK_URLLER = [
    "https://google.com@giris-yap.example/verify",
    "http://user:pass@login-secure.example.xyz:8080/path",
    "http://192.168.10.5/secure/account-update",
    "https://xn--gogle-0nd.com/",
    "https://ŞİRKET.example/giriş",
    "https://docs.python.org/3/library/urllib.parse.html#module-urllib.parse",
    "https://e-devlet-giris-dogrulama-merkezi.example/tr/index",
    "https://web.dev/learn/",
    "https://karpathy.github.io/",
    "https://a.b.c.d.example.com/?q=1.2.3.4",
    "http://sub.domain.vip",
    "https://ex.com?x=https://evil-login.top",
]

GARIP_GIRDILER = [
    "123", "merhaba", "google.com", "www.google.com", "http://", "ftp://dosya.example/a",
    "javascript:alert(1)", "https://www.google com", "a" * 2500, "HTTPS://WWW.GOOGLE.COM",
    "https://www.google.com", "  https://Example.COM/Yol  ", "", "https://localhost/",
    "https://.example.com", "HTTP://Ab-C.Example.Org:8080/X?Y=Z",
]


def uyum_dosyasi(df, model, test_satirlari):
    # split: modelin eğitimde görmediği satırlar "test", eğitimdekiler "egitim", ek URL'ler "ek".
    # Doğrulama testi modelin gerçek başarısını yalnızca "test" satırlarında ölçer.
    bolumler = ["test" if i in test_satirlari else "egitim" for i in df.index] + ["ek"] * len(EK_URLLER)
    satirlar = []
    for url, bolum in zip(list(df["url"]) + EK_URLLER, bolumler):
        oz = tum_ozellikler(url)
        X = pd.DataFrame([oz])[OZELLIKLER]
        satirlar.append({
            "url": url,
            "split": bolum,
            "features": oz,
            "proba": round(float(model.predict_proba(X)[0, 1]), 6),
            "leaf": int(model.apply(X)[0]),
        })
    kontroller = []
    for girdi in GARIP_GIRDILER:
        url, hata = url_kontrol(girdi)
        kontroller.append({"input": girdi, "url": url, "error": hata})
    return {"urls": satirlar, "validation": kontroller}


def yaz(yol, veri):
    yol.parent.mkdir(parents=True, exist_ok=True)
    yol.write_text(json.dumps(veri, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Yazıldı:", yol.relative_to(KOK))


if __name__ == "__main__":
    df, model, dogruluk, test_satirlari = egit()
    yaz(KOK / "src" / "engine" / "model.json", agaci_aktar(model, dogruluk))
    yaz(KOK / "tests" / "fixtures" / "parity.json", uyum_dosyasi(df, model, test_satirlari))
