# Kararlar

- **K-001 (2026-11-28) Yeniden yazım yok.**
  - Karar: Mevcut tek sayfa korunuyor, kademeli genişletiliyor.
  - Neden: Çalışıyor, canlıda kullanılıyor, build gerektirmiyor.
- **K-002 Build aracı yok.**
  - Karar: Modüller düz `<script src>` dosyalarıyla bölünecek.
  - Neden: Vercel "Other" kurulumu ve ortamda Node olmaması.
- **K-003 Canlı veritabanına doğrudan yazılmaz.**
  - Karar: Şema değişiklikleri `migrations/NNN_*.sql` dosyası olarak hazırlanır, kullanıcı onayıyla uygulanır ve sonra `supabase.sql`'e işlenir.
- **K-004 Trello içe aktarma ham + doğrulama kuyruğu olarak yapılır.**
  - Otomatik kurum ve kişi eşleşmeleri "aday" olarak tutulur.
  - Aynı isimli kişiler birleştirilmez.
  - Kaynak kart URL'si saklanır.
- **K-005 Ajanlar rol aşamalarıdır, ayrı süreç değildir.**
  - Ayrıntı: [AGENTS.md](AGENTS.md).
  - Paralel büyük işlerde worktree ile gerçek alt ajan kullanılabilir.
- **K-006 Excel dışa aktarma CSV olarak yapılır.**
  - Karar: `;` ayraç ve UTF-8 BOM kullanılır.
  - Neden: Kütüphane gerekmiyor, Türkçe Excel doğru açıyor. Gerçek .xlsx gerekirse B-200 kapsamında SheetJS değerlendirilecek.
