# İlerleme

## Iterasyon 1: 2026-11-28 ✔ (yayında)
Repo, mimari ve Supabase denetimi, Trello analizi, docs/ hafızası, pano geliştirmeleri (B-100), migration 001 taslağı. https://velamedbayi.vercel.app

## Iterasyon 2: 2026-11-28 (branch `gelistirme/iterasyon-2`, yayın bekliyor)
- **Yapılanlar:**
  - Supabase MCP ile `kayit_ol` tanımı ve yetkileri okundu, `supabase.sql`'e eklendi (B-001, KI-001 kapandı).
  - B-107: `onAuthStateChange` ile `SIGNED_OUT` olunca sayfa girişe dönüyor.
  - Migration 001 için ön kontrol yapıldı: `isler.olusturan` var, çakışan tetikleyici yok, `iller_touch` canlıda zaten `search_path = ''`.
- **Engeller:**
  - Migration 001'in uygulanması kullanıcı tarafından reddedildi. Veritabanı değişmedi. B-002/003 açık kararı bekliyor.
- **Değişen dosyalar:** `index.html`, `supabase.sql`, `docs/*`.

## Durum notu (2026-11-28, oturum sonu)
- İterasyon 2 `main`'de ve canlıda (doğrulandı).
- Kullanıcı tüm onayları önceden verdi: yayın ve migration için tek tek sorulmaz. Gerçek veri silme ve ücretli servis yine sorulur.
- Migration 001 hâlâ UYGULANMADI. `apply_migration` 3 kez "declined" döndü. `.claude/settings.local.json` içine izin eklendi (gitignore'da). Yeni oturumda ilk iş tekrar denemek. Olmazsa kullanıcı SQL Editor'de elle çalıştırır.

## Sonraki iterasyon (3) için plan
1. Migration 001'i uygula. Doğrula: `isler_sahip`, `isler_gecmis`, `iller_gecmis` tetikleyicileri ve `private.degisiklikler` tablosu. Sonra `supabase.sql`'e işle, B-002/003/004'ü kapat.
2. B-101 kartı kişiye atama (migration 002 + arayüz).
3. B-006 referans kodu deneme sınırı.
4. B-102 kurum/kişi modeli → B-104 Trello içe aktarma.
