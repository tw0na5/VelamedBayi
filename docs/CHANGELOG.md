# Değişiklik Günlüğü

## [Yayınlanmadı] gelistirme/iterasyon-2
### Eklendi
- `supabase.sql`: `public.kayit_ol` tanımı ve yetkisi canlıdan alınıp eklendi (B-001).
- Oturum kapanınca ya da token yenilenemeyince sayfa girişe döner (`onAuthStateChange`, B-107).

## 2026-11-28 iterasyon-1 (yayında)
### Eklendi
- İş Panosu:
  - Gecikmiş takip rozeti (kırmızı) ve "Bugün" rozeti
  - Tarih filtresi: Gecikmiş / Bugün / Bu hafta / Tarihsiz
  - Durum satırında gecikmiş kart sayısı
- "Excel'e aktar": görünen kartları Türkçe Excel'de doğru açılan CSV olarak indirir.
- `migrations/001_guvenlik_ve_denetim.sql` (uygulanmadı)
- `docs/` kalıcı proje hafızası

### Düzeltildi
- Yeni kartın varsayılan tarihi UTC yerine yerel gün.
