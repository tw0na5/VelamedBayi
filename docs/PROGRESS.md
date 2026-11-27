# İlerleme

## Iterasyon 1: 2026-11-28 ✔
- **Yapılanlar:**
  - Repo, mimari ve canlı Supabase denetimi
  - Trello analizi (1.357 kart)
  - docs/ kalıcı hafıza
  - Pano geliştirmeleri (B-100)
  - Migration 001 taslağı
- **Değişen dosyalar:**
  - `index.html`
  - `migrations/001_guvenlik_ve_denetim.sql`
  - `docs/*`
  - `CLAUDE.md`
- **Yayın:** kullanıcı onayıyla 2026-11-28 `main`e alındı, https://velamedbayi.vercel.app canlıda. `.vercelignore` ile docs/, migrations/, SQL ve md dosyaları yayından çıkarıldı (404 doğrulandı).
- **Engeller:**
  - Supabase MCP bu oturumda yüklü değil. Bu yüzden `kayit_ol` tanımı okunamadı (B-001) ve migration uygulanamadı.
  - Panonun giriş yapılmış hali otomatik test edilemedi.

## Sonraki iterasyon (2) için plan
1. **Kullanıcı (yapıldı, yayında):**
   - Branch'i inceleyip giriş yapmış olarak manuel test etmek.
   - Onay verirse `main`'e merge ve push.
2. **Kullanıcı ya da MCP:**
   - Migration 001'i uygulamak.
   - `kayit_ol` tanımını almak: `select pg_get_functiondef('public.kayit_ol'::regproc);`
3. B-101 kartı kişiye atama (migration 002 + arayüz) ve B-107 oturum dönüşü.
4. B-102 kurum/kişi modeli tasarımı → B-104 Trello içe aktarma.
