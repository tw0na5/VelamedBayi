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

## Bekleyen migration
- `001_guvenlik_ve_denetim.sql`: **UYGULANMADI**
  - `iller_touch` için search_path düzeltmesi
  - `olusturan` alanının sahteciliğe karşı korunması
  - `private.degisiklikler` audit log tablosu
  - `(durum, sira)` indeksi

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
