# Veritabanı Şeması

Kaynak: [supabase.sql](../supabase.sql). Bekleyen değişiklikler `migrations/` altında.

## Mevcut
| Tablo | Amaç | RLS |
|---|---|---|
| `public.iller` | İl başına sorumlu, bayi, yetkili, tel, adres, notlar, `isler` (eski jsonb) | izinli_mi: select / insert / update |
| `public.isler` | Pano kartları: il, başlık, açıklama, durum, sıra, tarih, oluşturan | izinli_mi: tümü |
| `public.izinli_kullanicilar` | İzin listesi | RLS açık, politika yok (istemciden erişilemez) |
| `private.ayarlar` | Referans kodu hash'i | Tüm rollerden revoke |

**Fonksiyonlar**
- `private.izinli_mi()`
- `public.iller_touch()`
- `public.isler_touch()`
- `public.kayit_ol(kullanici, sifre, referans)`: security definer, `search_path = ''`. Tanımı `supabase.sql` içinde. anon ve authenticated çalıştırabilir.

## Uygulanan migration'lar
- 001 güvenlik ve denetim, 002 kart atama, 003 referans deneme sınırı: **UYGULANDI** (2026-11-28). 001 içeriği:
  - `iller_touch` için search_path düzeltmesi
  - `olusturan` alanının sahteciliğe karşı korunması
  - `private.degisiklikler` audit log tablosu
  - `(durum, sira)` indeksi

## 004_kurum_kisi.sql (B-102): **UYGULANDI** 2026-11-28
| Tablo / alan | Amaç | RLS |
|---|---|---|
| `public.kurumlar` | id, il, ad, `tur` ∈ hastane/klinik/bayi/diger, `ust_id` (üst kurum; ör. hastane içindeki ameliyathane/YBÜ birimi, on delete set null), notlar, olusturan, created_at, updated_at | izinli_mi: tümü |
| `public.kisiler` | id, `kurum_id` (on delete set null), ad, `rol` ∈ hekim/hemsire/teknisyen/satinalma/bayi_yetkilisi/yonetici/diger, unvan, tel, eposta, notlar, olusturan, zaman damgaları. **Ad için unique yok** (aynı isimli hekimler birleştirilmez) | izinli_mi: tümü |
| `public.isler.kurum_id`, `isler.kisi_id` | Kart ↔ kurum ↔ kişi bağı, nullable, on delete set null | (mevcut) |

- `public.crm_touch()`: updated_at + olusturan koruması (iki tabloya bağlı).
- Audit: `private.kaydet_degisiklik('id')` her iki tabloda. Realtime publication'a eklenir.
- İndeksler: kurumlar(il), kurumlar(ust_id), kisiler(kurum_id), isler(kurum_id), isler(kisi_id).
- Hasta verisi alanı yoktur.

## 006_cihazlar.sql (B-105): **UYGULANDI** 2026-11-28
| Tablo | Amaç | RLS |
|---|---|---|
| `public.cihazlar` | Her satır bir fiziksel parça. `urun`, `parca_tipi` ∈ monitor/modul/kanal_kablosu/guc_kablosu/modul_kablosu/parmak_probu/buyuk_cihaz/kucuk_cihaz/kamera_kolu/diger, `alt_tip` (ör. B8, MGL-SP-6, yetişkin/pediatrik), `seri_no` (nullable), `lot`, `ust_id` (parça → monitör/ana cihaz), `set_no` (kaynaktaki set etiketi), `durum` ∈ ofiste/demoda/sahada_kullanimda/satildi/serviste/bilinmiyor, `kurum_id` (on delete set null), `konum_notu` (kaynaktaki ham metin), `sorumlu` ∈ Yıldırım/Tuna/Hakan (nullable), `demo_baslangic`/`demo_bitis`, `dogrulama_gerekli` + `dogrulama_notu`, `kaynak`, notlar, olusturan, zaman damgaları | izinli_mi: tümü |
| `public.cihaz_hareketleri` | Zimmet/konum geçmişi: `cihaz_id` (cascade), `tarih`, eski/yeni durum, eski/yeni `kurum_id`, `konum_notu`, `aciklama`, `yapan` (tetikleyiciyle auth.uid()'e zorlanır) | izinli_mi: tümü |

- **Seri no unique değildir**: kaynakta tekrar eden seriler var. `(urun, lower(seri_no))` normal indeks; şüpheli satırlar `dogrulama_gerekli=true` ile kuyruğa alınır.
- Tetikleyici `cihaz_hareket_yaz`: insert'te ilk kayıt; update'te `durum`/`kurum_id`/`konum_notu` değişirse otomatik hareket satırı.
- `public.crm_touch()` (cihazlar), audit `private.kaydet_degisiklik('id')` (iki tablo), realtime.
- Hekim geri bildirimi şimdilik `notlar`; faaliyet modeli (B-103) sonrası ilişkilendirilecek.
- Hasta verisi alanı yoktur.

## Hedef model (taslak, iterasyon 2+)
```
kurumlar (tur: hastane | klinik | bayi | diger, il, ad, alternatif_adlar[])
  └─ birimler (anestezi, KVC, YBÜ, ameliyathane …)
kisiler (ad, unvan, kurum_id, birim_id, rol: hekim | teknisyen | satinalma | bayi_yetkilisi)
    ↳ aynı isimli kişiler otomatik birleştirilmez
faaliyetler (tur: ziyaret | demo | egitim | kurulum | teslim | servis | toplanti,
             planlanan_tarih, gerceklesen_tarih, kurum_id, kisi_id[], urun_id[], sonuc, sonraki_adim)
firsatlar (kurum_id, urun_id, asama, tahmini_tutar, kaynak_faaliyet_id)
urunler (ad, kategori, beden/numara)
cihazlar (urun_id, seri_no, konum_kurum_id, zimmet_kisi, demo_baslangic, demo_bitis)
stok_hareketleri (urun_id, lot, skt, miktar, kimden, kime)
trello_ham (kart_id, pano, liste, metin, url, durum: bekliyor | eslesti | reddedildi)
```

Kişisel ve klinik veri kuralı: hasta kimliği ya da hasta sağlık verisi alınmaz (bkz. [SECURITY.md](SECURITY.md)).
