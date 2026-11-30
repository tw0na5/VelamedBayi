# Güvenlik ve KVKK

## Mevcut durum (iterasyon 1 denetimi)
- **Doğru kurulmuş:**
  - Tarayıcıda yalnızca publishable anahtar var.
  - RLS tüm tablolarda açık ve izin listesine bağlı.
  - `private` şeması istemciye kapalı.
  - Referans kodu bcrypt hash olarak tutuluyor.
- **Anonim erişim:** Anon anahtarla `iller`, `isler`, `izinli_kullanicilar` boş liste döndürüyor; RLS çalışıyor (2026-11-28, canlıda doğrulandı).
- **XSS:** Kullanıcı metinleri `textContent` ya da `esc()` ile basılıyor.
  - Yeni kodda da bu kural geçerli.
  - `esc()` tek tırnağı kaçırmıyor; yalnızca çift tırnaklı attribute içinde kullanılmalı.

## Açıklar ve riskler
- B-003: `isler.olusturan` istemciden yazılabiliyor. Düzeltmesi migration 001'de.
- B-006: `kayit_ol` için deneme sınırı yok. Öneri: başarısız denemeleri `private` tablosunda sayıp IP ya da zaman penceresiyle sınırlamak.
- Rol yok: izinli her kullanıcı her şeyi okuyup yazabiliyor. Yönetici ve saha rolleri B-102 ile birlikte tasarlanacak.

## KVKK kuralları
- **Hasta verisi:** Hasta adı, TC no, protokol no ya da sağlık verisi sisteme **alınmaz**. Serbest metin alanlarına uyarı metni eklenecek.
- **Kişi verisi:** Hekim ve personel adları iş iletişimi verisi olarak tutulur. Erişim izinli kullanıcılarla sınırlıdır, silme talebi işlenebilir olmalı.
- **Trello verisi:** Trello JSON'ları repoya ve dokümanlara konmaz; yalnızca özet istatistik yazılır.
- **AI asistan:** Kullanıcının kendi oturumu ve RLS yetkisiyle sorgu yapar, servis anahtarıyla değil. Harici LLM'e gönderilen veri en aza indirilir.

## Yedekleme (2026-11-30)
- Supabase projesinde otomatik yedek yok (`supabase backups list`: backups boş, PITR kapalı; ücretsiz plan).
- Geçici çözüm: `tools/yedek.ps1` tüm public tabloları JSON olarak `Belgeler\VelamedYedek\<tarih>` klasörüne yazar (son 30 yedek tutulur). Kişisel veri içerir; repoya girmez. İlk yedek 2026-11-30 alındı ve sayılar doğrulandı.
- Kalıcı çözüm seçenekleri: Supabase Pro planı (günlük yedek, ücretli) ya da yedek betiğinin Windows Görev Zamanlayıcı ile günlük çalıştırılması.

## Çevrimdışı kayıt kuyruğu (Tur 9, KVKK)
- Kuyruk (`localStorage vbKuyruk`) kişisel olabilecek saha notu içerir; yalnız bu cihazda durur, yaşam süresi 7 gündür. Süresi dolan kayıt gönderilmez; girişte "N eski kayıt gönderilemedi ve silinecek" onayıyla silinir (iptal edilirse cihazda kalır, tekrar sorulur).
- Başka kullanıcıya ait kayıtlar bu hesapla gönderilmez; girişte silinmesi sorulur. Çıkışta gönderilmemiş kayıt uyarısı ve cihazdan silme seçeneği vardır.
- Gönderim öncesi `sb.auth.getSession()`; oturum yoksa gönderilmez. Kalıcı hata yalnız 42501/23502/23503/23514/22P02/P0001/PGRST204 ve `faaliyetler_pkey` dışı 23505; diğer hatalar geçici sayılır.

## Çevrimdışı liste önbelleği (Tur 10, KVKK)
- `localStorage vbOn_<kullanıcı>`: kurum ve kişi listelerinin tam satırları (ad, rol, iletişim alanları dahil), 7 gün. Çıkışta (#out ve `SIGNED_OUT`) tüm `vbOn_*` silinir; açılış/girişte süresi dolan ve başka kullanıcıya ait olanlar silinir. Oturum kapatılmadan tarayıcı kapanırsa 7 gün cihazda kalır: paylaşılan cihazda mutlaka çıkış yapılmalı.
- `sessionStorage vbTaslak`: gönderilmekte olan kayıt metni; başarıda ve çıkışta silinir, sekme kapanınca tarayıcı siler.
- Çıkışta silinmeyenler (kişisel veri değil): `vbSkL` (son ürün/lot), `vbMl`, `yoF` (filtre), `oGz` (gizlenen öneri kurum id'leri). `vbKuyruk` için bkz. Tur 9 notu.
- Tur 11: `localStorage vbStok` (çevrimdışı gönderilen kayıtların bekleyen stok önerisi): ham metin/özetin ilk 60 karakterini içerir (kişisel veri içerebilir), 7 gün. Çıkışta çıkan kullanıcının öğeleri silinir; başka kullanıcının öğeleri süreleri dolunca düşer.
