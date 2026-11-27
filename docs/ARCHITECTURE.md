# Mimari

```
Tarayıcı (index.html + config.js, build yok)
   │  supabase-js 2.45.4 (CDN)
   ▼
Supabase bpgsbecszuuiikegvnfh
   ├─ Auth: kullanici@bayi.local sahte e-postalar, açık kayıt kapalı
   ├─ PostgREST: iller, isler, rpc/kayit_ol
   ├─ Realtime: iller ve isler değişiklikleri
   └─ RLS: private.izinli_mi() (izin listesine bağlı)
Yayın: GitHub tw0na5/VelamedBayi main → Vercel (statik)
```

## Gerçekten çalışan modüller (2026-11-28 itibarıyla)
| Modül | Durum | Not |
|---|---|---|
| Giriş / çıkış | Çalışıyor | Türkçe karakterler normalize ediliyor |
| Referans koduyla kayıt | Çalışıyor | Canlıda doğrulandı; fonksiyonun SQL tanımı repoda yok |
| İl haritası, sorumlu/bayi düzenleme | Çalışıyor | Otomatik kayıt (600 ms), realtime |
| İş Panosu (3 sütun, sürükle-bırak) | Çalışıyor | Kart il'e bağlı; kişiye atanamıyor |
| Gecikmiş/bugün işaretleri, tarih filtresi, Excel (CSV) | **Yeni, iterasyon 1** | Branch: `gelistirme/iterasyon-1` |

## Kısıtlar
- Tek dosyalık mimari ~75 KB. Bunun 60 KB'ı harita path verisi.
- Yeni modüller (CRM, cihaz, stok) eklendikçe JS ayrı dosyalara bölünmeli. Build adımı gerekmeden `<script src>` ile bölmek yeterli (K-002).
- Ortamda Node veya Python yok. Testler Edge headless ile çalışıyor (bkz. [TEST_REPORT.md](TEST_REPORT.md)).
