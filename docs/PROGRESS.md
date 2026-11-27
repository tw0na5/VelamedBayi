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

## Sonraki iterasyon (3) için plan
1. Kullanıcı: branch'i manuel test etmek (oturum düşmesi), onaylarsa `main`'e almak.
2. Kullanıcı kararı: migration 001 uygulansın mı, değişiklik istenen yer var mı?
3. B-101 kartı kişiye atama (migration 002 taslağı + arayüz). Migration onay ister.
4. B-102 kurum/kişi modeli tasarımı → B-104 Trello içe aktarma.
