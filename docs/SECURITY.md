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
