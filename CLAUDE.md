# VelamedBayi – Velamed (saha, CRM, cihaz ve pano uygulaması)

Velamed'in bayi/il sorumluluk haritası ve iş panosu. Kullanıcı arayüzü ve tüm yazışmalar **Türkçe**.

## Yapı
- `index.html` – tüm uygulama (HTML + CSS + JS tek dosyada, sıkıştırılmış tarzda yazılmış). Build adımı yok, paket yöneticisi yok.
  - Türkiye il haritası (SVG `path`, `data-n` = il adı). İl seçince sorumlu, bayi, yetkili, tel, adres, notlar düzenlenir.
  - İş Panosu (`#pano`): Trello tarzı kartlar, sütunlar `yapilacak` / `devam` / `tamam`, sürükle-bırak (`sira` alanı ile sıralama).
  - supabase-js `@2.45.4` CDN'den yüklenir. Realtime ile değişiklikler diğer ekranlara yansır.
- `config.js` – `SUPABASE_URL` ve publishable (anon) anahtar. Tarayıcıda görünmesi normal; **service_role/secret anahtar asla buraya yazılmaz.**
- `supabase.sql` – şema ve RLS kuralları (referans; Supabase SQL Editor'de elle çalıştırılır).
- `KURULUM.md` – kullanıcı ekleme, Supabase ve Vercel kurulum rehberi.

## Altyapı
- **Supabase** projesi: `bpgsbecszuuiikegvnfh`
  - Tablolar: `public.iller` (il başına kayıt, `sorumlu` ∈ Yıldırım/Tuna/Hakan), `public.isler` (pano kartları), `public.izinli_kullanicilar` (izin listesi), `private.ayarlar` (referans kodu hash'i).
  - Erişim: tüm RLS kuralları `private.izinli_mi()` ile izin listesine bağlı. Girişi olan ama listede olmayan hesap hiçbir şey göremez.
  - Kullanıcı adları `kullanici@bayi.local` biçiminde sahte e-postalar; uygulamada sadece `kullanici` yazılır.
  - Açık kayıt kapalı; kayıt yalnızca referans koduyla `public.kayit_ol(kullanici, sifre, referans)` RPC'si üzerinden. **Not:** bu fonksiyonun tanımı `supabase.sql` içinde yok, sadece veritabanında var.
- **Vercel**: statik site olarak yayınlanıyor (Framework: Other). GitHub `tw0na5/VelamedBayi` reposuna push → otomatik yayın.

## Proje hafızası (yeni oturumda önce bunları okuyun)
- `docs/PROGRESS.md` (nerede kaldık), `docs/BACKLOG.md` (öncelikler), `docs/DECISIONS.md`, `docs/KNOWN_ISSUES.md`.
- Diğerleri: PROJECT_CONTEXT, BUSINESS_REQUIREMENTS, ARCHITECTURE, DATABASE_SCHEMA, AGENTS, ROADMAP, SECURITY, TEST_REPORT, CHANGELOG.
- **Ajan sistemi:** Ana oturum 00 Orkestratör'dür. İşler `.claude/agents/` içindeki uzman alt ajanlara (Agent aracı) verilir, yayından önce `qa-guvenlik` çalışır. Ayrıntı: `docs/AGENTS.md`.
- Her iterasyon sonunda PROGRESS, BACKLOG, CHANGELOG, TEST_REPORT güncellenir. Anahtar/şifre bu dosyalara yazılmaz.
- Şema değişiklikleri `migrations/NNN_*.sql` olarak hazırlanır, onaydan sonra uygulanır, sonra `supabase.sql`'e işlenir.
- `main`'e push = canlı yayın (Vercel); kullanıcı onayı olmadan yapılmaz. Geliştirme `gelistirme/*` branch'lerinde.
- Trello JSON'ları (`~/Downloads/*-program*.json`) kişisel veri içerir; repoya eklenmez.
- Ortamda Node/Python yok; testler Edge headless ile (`docs/TEST_REPORT.md`).

## Çalışma notları
- Şema değişikliklerini hem Supabase'e uygulayın hem `supabase.sql`'e ekleyin ki dosya güncel kalsın.
- Yerelde denemek için `index.html`'i basit bir statik sunucuyla açmak yeterli (ör. `npx serve` ya da `python -m http.server`).
- Mevcut kod stili: kısa değişken adları, tek satırlık fonksiyonlar. Yeni kod bu stile uymalı.
